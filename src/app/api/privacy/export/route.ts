import { NextResponse } from "next/server";
import { isMissingRelationError, loadProfile } from "@/lib/auth/profile";
import { getOptionalUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getOptionalUser();
  if (!user) {
    return NextResponse.json(
      { error: "Inicia sesión para exportar tus datos personales." },
      { status: 401 },
    );
  }

  const loaded = await loadProfile(user);
  const supabase = await createClient();

  let lessonProgress: unknown[] = [];
  let submissions: unknown[] = [];
  let credentials: unknown[] = [];

  if (supabase && user.id !== "demo-student") {
    const [progRes, subRes, credRes] = await Promise.all([
      supabase.from("user_lesson_progress").select("*").eq("user_id", user.id),
      supabase
        .from("code_submissions")
        .select("id, lesson_slug, exercise_slug, language, status, public_passed, public_total, created_at")
        .eq("user_id", user.id),
      supabase
        .from("issued_credentials")
        .select("verification_code, template_slug, recipient_display_name, revoked, issued_at")
        .eq("user_id", user.id),
    ]);

    if (!progRes.error && progRes.data) lessonProgress = progRes.data;
    else if (progRes.error && !isMissingRelationError(progRes.error)) lessonProgress = [];

    if (!subRes.error && subRes.data) submissions = subRes.data;
    if (!credRes.error && credRes.data) credentials = credRes.data;
  }

  const exportPayload = {
    schema: "codepro-academy.privacy-export.v1",
    legalBasis: ["Ley 787 Nicaragua", "GDPR Art. 20 (Portabilidad)"],
    exportedAt: new Date().toISOString(),
    account: {
      id: user.id,
      email: user.email,
      profile: loaded.profile,
    },
    lessonProgress,
    submissions,
    credentials,
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="codepro-datos-${user.id.slice(0, 8)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
