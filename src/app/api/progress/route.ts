import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isMissingRelationError } from "@/lib/auth/profile";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";

const progressPatchSchema = z.object({
  lessonSlug: z.string().min(2).max(120),
  moduleSlug: z.string().min(2).max(120),
  primmStage: z.enum(["predict", "run", "investigate", "modify", "make"]).optional(),
  predictionText: z.string().max(1000).optional(),
  draftCode: z.record(z.string(), z.string().max(25000)).optional(),
  completed: z.boolean().optional(),
});

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, progress: null });
  }

  const lessonSlug = request.nextUrl.searchParams.get("lessonSlug");
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ authenticated: true, progress: null });
  }

  if (lessonSlug) {
    const { data, error } = await supabase
      .from("user_lesson_progress")
      .select("lesson_slug, module_slug, primm_stage, prediction_text, draft_code, completed")
      .eq("user_id", user.id)
      .eq("lesson_slug", lessonSlug)
      .maybeSingle();

    if (error && isMissingRelationError(error)) {
      return NextResponse.json({ authenticated: true, progress: null, schemaPending: true });
    }

    return NextResponse.json({ authenticated: true, progress: data ?? null });
  }

  const { data, error } = await supabase
    .from("user_lesson_progress")
    .select("lesson_slug, module_slug, completed, updated_at")
    .eq("user_id", user.id);

  if (error && isMissingRelationError(error)) {
    return NextResponse.json({ authenticated: true, items: [], schemaPending: true });
  }

  return NextResponse.json({ authenticated: true, items: data ?? [] });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  const parsed = progressPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos de progreso inválidos.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ synced: false, mode: "guest" });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ synced: false, mode: "offline" });
  }

  const now = new Date().toISOString();
  const payload = {
    user_id: user.id,
    lesson_slug: parsed.data.lessonSlug,
    module_slug: parsed.data.moduleSlug,
    ...(parsed.data.primmStage ? { primm_stage: parsed.data.primmStage } : {}),
    ...(parsed.data.predictionText !== undefined
      ? { prediction_text: parsed.data.predictionText }
      : {}),
    ...(parsed.data.draftCode ? { draft_code: parsed.data.draftCode } : {}),
    ...(parsed.data.completed !== undefined
      ? {
          completed: parsed.data.completed,
          completed_at: parsed.data.completed ? now : null,
        }
      : {}),
    updated_at: now,
  };

  const { error } = await supabase
    .from("user_lesson_progress")
    .upsert(payload, { onConflict: "user_id,lesson_slug" });

  if (error) {
    if (isMissingRelationError(error)) {
      await supabase.from("user_progress").upsert({
        user_id: user.id,
        module_slug: parsed.data.moduleSlug,
        lesson_slug: parsed.data.lessonSlug,
        completed: parsed.data.completed ?? false,
        last_activity_at: now,
        updated_at: now,
      });
      return NextResponse.json({ synced: true, mode: "fallback" });
    }
    return NextResponse.json(
      { synced: false, error: "No fue posible sincronizar en este momento." },
      { status: 500 },
    );
  }

  await supabase.from("user_progress").insert({
    user_id: user.id,
    module_slug: parsed.data.moduleSlug,
    lesson_slug: parsed.data.lessonSlug,
    completed: parsed.data.completed ?? false,
    last_activity_at: now,
    updated_at: now,
  });

  return NextResponse.json({ synced: true, mode: "cloud", updatedAt: now });
}
