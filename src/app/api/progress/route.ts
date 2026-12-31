import { NextResponse } from "next/server";
import { z } from "zod";
import { isMissingRelationError } from "@/lib/auth/profile";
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
    return NextResponse.json({ ok: true, persisted: "local" });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Progreso inválido." }, { status: 400 });
  }
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, persisted: "local" });
  }

  const { data: existing, error: readError } = await supabase
    .from("user_progress")
    .select("id")
    .eq("user_id", user.id)
    .eq("lesson_slug", parsed.data.lessonId)
    .maybeSingle();

  if (readError && isMissingRelationError(readError)) {
    return NextResponse.json({ ok: true, persisted: "local" });
  }

  const payload = {
    user_id: user.id,
    lesson_slug: parsed.data.lessonId,
    last_activity_at: new Date().toISOString(),
  };
  const { error: progressError } = existing?.id
    ? await supabase.from("user_progress").update(payload).eq("id", existing.id)
    : await supabase.from("user_progress").insert(payload);
  if (progressError) {
    if (isMissingRelationError(progressError)) {
      return NextResponse.json({ ok: true, persisted: "local" });
    }
    return NextResponse.json({ error: "No se pudo guardar el progreso." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, persisted: "supabase" });
}
