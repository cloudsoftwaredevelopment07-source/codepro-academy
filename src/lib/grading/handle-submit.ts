import { z } from "zod";
import { getOptionalUser } from "@/lib/auth/require-user";
import { getExercises } from "@/lib/content/repository";
import { getOnlineCompilerProvider } from "@/lib/execution/online-compiler-provider";
import type { CodeExecutionProvider } from "@/lib/execution/types";
import { evaluateSubmission } from "@/lib/grading/evaluator";
import { limitSubmit } from "@/lib/ratelimit/limiter";
import { createAdminClient } from "@/lib/supabase/admin";

const submitSchema = z.object({
  exerciseSlug: z.string().min(1),
  language: z.enum(["python", "java", "csharp"]),
  files: z.record(z.string(), z.string()),
});

export async function handleSubmit(
  request: Request,
  provider: CodeExecutionProvider = getOnlineCompilerProvider(),
): Promise<Response> {
  const user = await getOptionalUser();
  if (!user) {
    return Response.json({ error: "Necesitas iniciar sesión para enviar una entrega." }, { status: 401 });
  }

  const parsed = submitSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "La entrega no tiene un formato válido." }, { status: 400 });
  }

  const limit = await limitSubmit(user.id);
  if (!limit.success) {
    return Response.json(
      { error: "Has alcanzado el límite de envíos calificados. Espera un momento." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const exercise = getExercises().items.find((item) => item.slug === parsed.data.exerciseSlug);
  if (!exercise) {
    return Response.json({ error: "No encontramos ese ejercicio." }, { status: 404 });
  }

  const files = [
    ...Object.entries(parsed.data.files).map(([name, content]) => ({ name, content })),
    ...exercise.tests.map((test, index) => ({
      name: exercise.language === "python" ? `tests/test_${index + 1}.py` : `Test${index + 1}.${exercise.language === "java" ? "java" : "cs"}`,
      content: test.testCode,
    })),
  ];

  const report = await provider.runTestSuite({
    language: exercise.language,
    framework: exercise.testFramework,
    files,
    expectedTestCount: exercise.tests.length,
  });

  const source = Object.values(parsed.data.files).join("\n");
  const grade = evaluateSubmission({
    report: {
      ...report,
      tests:
        report.tests.length > 0
          ? report.tests
          : exercise.tests.map((test) => ({
              name: test.name,
              status: "failed" as const,
              message: null,
            })),
    },
    expectedPublic: exercise.tests.filter((test) => !test.isHidden).map((test) => test.name),
    expectedHidden: exercise.tests.filter((test) => test.isHidden).map((test) => test.name),
    source,
    passThreshold: exercise.passThreshold,
    maxScore: exercise.maxScore,
  });

  const admin = createAdminClient();
  if (admin) {
    await admin.from("code_submissions").insert({
      user_id: user.id,
      exercise_id: exercise.id,
      language: exercise.language,
      files_json: parsed.data.files,
      is_graded: true,
      verdict: grade.verdict,
      score: grade.score,
      public_results_json: grade.publicResults,
      hidden_passed_count: grade.hiddenPassedCount,
      hidden_total_count: grade.hiddenTotalCount,
      execution_receipt_json: { provider: "server" },
    });
  }

  return Response.json({
    verdict: grade.verdict,
    score: grade.score,
    publicResults: grade.publicResults,
    hiddenSummary: grade.hiddenSummary,
  });
}
