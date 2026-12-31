import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { LESSONS_BY_SLUG } from "@/content";
import { languageSchema } from "@/content/schemas";
import { isMissingRelationError } from "@/lib/auth/profile";
import { getAuthenticatedUser, getOptionalUser } from "@/lib/auth/require-user";
import { translateError } from "@/lib/errors/translator";
import { gradeSubmission } from "@/lib/grading/grader";
import { checkRateLimit } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";

const submitSchema = z.object({
  lessonSlug: z.string().min(2).max(120),
  exerciseSlug: z.string().min(2).max(120),
  language: languageSchema,
  code: z.string().min(1).max(25_000),
  stdin: z.string().max(4_000).optional(),
  predictionCompleted: z.boolean().optional(),
});

export async function POST(request: NextRequest) {
  const user = await getOptionalUser();
  if (!user) {
    return NextResponse.json(
      { error: "Inicia sesión para enviar tu solución al calificador automático." },
      { status: 401 },
    );
  }

  const rl = await checkRateLimit(`submit:${user.id}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Demasiados envíos en un minuto. Revisa tus resultados antes de reintentar." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON inválido." }, { status: 400 });
  }

  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos de envío inválidos.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const lesson = LESSONS_BY_SLUG[parsed.data.lessonSlug];
  if (!lesson) {
    return NextResponse.json({ error: "Lección no encontrada." }, { status: 404 });
  }

  const outcome = await gradeSubmission({
    lessonSlug: parsed.data.lessonSlug,
    exerciseSlug: parsed.data.exerciseSlug,
    language: parsed.data.language,
    code: parsed.data.code,
    stdin: parsed.data.stdin,
  });

  const pedagogicalError = outcome.stderr
    ? translateError(outcome.stderr, parsed.data.language)
    : null;

  // Persiste envío y actualiza progreso automáticamente cuando hay sesión real en Supabase
  const realUser = await getAuthenticatedUser();
  if (realUser) {
    const supabase = await createClient();
    if (supabase) {
      const publicPassed = outcome.publicResults.filter((r) => r.passed).length;
      const { error: insertErr } = await supabase.from("code_submissions").insert({
        user_id: realUser.id,
        lesson_slug: parsed.data.lessonSlug,
        exercise_slug: parsed.data.exerciseSlug,
        language: parsed.data.language,
        source_code: parsed.data.code,
        status: outcome.status,
        public_passed: publicPassed,
        public_total: outcome.publicResults.length,
        hidden_passed: outcome.hiddenSummary.passed,
        hidden_total: outcome.hiddenSummary.total,
        duration_ms: outcome.durationMs,
        feedback: {
          cheatReason: outcome.cheatReason ?? null,
          ruleId: pedagogicalError?.ruleId ?? null,
        },
      });

      if (insertErr && !isMissingRelationError(insertErr)) {
        // No bloqueamos la entrega del resultado al estudiante por un fallo transitorio de log.
      }

      if (outcome.status === "passed") {
        const now = new Date().toISOString();
        await supabase.from("user_lesson_progress").upsert(
          {
            user_id: realUser.id,
            lesson_slug: parsed.data.lessonSlug,
            module_slug: lesson.moduleSlug,
            completed: true,
            completed_at: now,
            updated_at: now,
          },
          { onConflict: "user_id,lesson_slug" },
        );
      }
    }
  }

  return NextResponse.json({
    ...outcome,
    pedagogicalError,
  });
}
