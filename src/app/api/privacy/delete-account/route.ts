import { NextResponse } from "next/server";
import { z } from "zod";
import { getOptionalUser } from "@/lib/auth/require-user";
import { anonymizeProfile } from "@/lib/privacy/export-data";
import { createAdminClient } from "@/lib/supabase/admin";

const bodySchema = z.object({
  keepDownloadedArchive: z.boolean(),
  revokePublicCredentials: z.boolean(),
});

export async function POST(request: Request) {
  const user = await getOptionalUser();
  if (!user) {
    return NextResponse.json({ error: "Necesitas iniciar sesión." }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Indica cómo quieres ejercer el derecho al olvido." }, { status: 400 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({
      ok: true,
      mode: "local-only",
      message:
        "La eliminación en servidor está pendiente de SUPABASE_SECRET_KEY. Descarga tus datos y vuelve a intentarlo cuando el secreto esté configurado.",
      keepDownloadedArchive: parsed.data.keepDownloadedArchive,
    });
  }

  await admin.from("profiles").update(anonymizeProfile({ id: user.id })).eq("id", user.id);
  await admin.from("user_lesson_progress").delete().eq("user_id", user.id);
  await admin.from("code_submissions").update({ files_json: {} }).eq("user_id", user.id);

  if (parsed.data.revokePublicCredentials) {
    await admin
      .from("issued_credentials")
      .update({ status: "revoked", revoked_reason: "derecho_al_olvido" })
      .eq("user_id", user.id);
  }

  return NextResponse.json({
    ok: true,
    keepDownloadedArchive: parsed.data.keepDownloadedArchive,
    revokedPublicCredentials: parsed.data.revokePublicCredentials,
  });
}
