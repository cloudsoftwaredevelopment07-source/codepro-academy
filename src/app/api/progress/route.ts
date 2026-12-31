import { NextResponse } from "next/server";
import { z } from "zod";
import { getOptionalUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  lessonId: z.string(),
  primmStage: z.enum(["predict", "run", "investigate", "modify", "make"]),
  predictionText: z.string().optional(),
  draftCode: z.record(z.string(), z.string()).optional(),
});

export async function POST(request: Request) {
  const user = await getOptionalUser();
  if (!user) {
    return NextResponse.json({ error: "Necesitas iniciar sesión." }, { status: 401 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Progreso inválido." }, { status: 400 });
  }
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, persisted: "local" });
  }
  const { error } = await supabase.from("user_lesson_progress").upsert({
    user_id: user.id,
    lesson_id: parsed.data.lessonId,
    primm_stage: parsed.data.primmStage,
    prediction_text: parsed.data.predictionText ?? null,
    draft_code_json: parsed.data.draftCode ?? {},
    updated_at: new Date().toISOString(),
  });
  if (error) {
    return NextResponse.json({ error: "No se pudo guardar el progreso." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, persisted: "supabase" });
}
