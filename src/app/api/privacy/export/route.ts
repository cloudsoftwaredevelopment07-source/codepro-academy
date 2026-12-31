import { NextResponse } from "next/server";
import { getOptionalUser } from "@/lib/auth/require-user";
import { buildPrivacyExport } from "@/lib/privacy/export-data";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const user = await getOptionalUser();
  if (!user) {
    return NextResponse.json({ error: "Necesitas iniciar sesión." }, { status: 401 });
  }
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      buildPrivacyExport({ profile: { id: user.id, email: user.email }, progress: [], submissions: [], credentials: [] }),
    );
  }

  const [profile, progress, submissions, credentials] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("user_lesson_progress").select("*").eq("user_id", user.id),
    supabase.from("code_submissions").select("id, exercise_id, verdict, score, created_at").eq("user_id", user.id),
    supabase.from("issued_credentials").select("id, verification_code, status, issued_at").eq("user_id", user.id),
  ]);

  return NextResponse.json(
    buildPrivacyExport({
      profile: profile.data ?? { id: user.id, email: user.email },
      progress: progress.data ?? [],
      submissions: submissions.data ?? [],
      credentials: credentials.data ?? [],
    }),
  );
}
