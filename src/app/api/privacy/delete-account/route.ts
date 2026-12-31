import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isMissingRelationError } from "@/lib/auth/profile";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const deleteSchema = z.object({
  confirmPhrase: z.literal("ELIMINAR MI CUENTA"),
  revokeCredentials: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Debes iniciar sesión para solicitar la eliminación o anonimización de tu cuenta." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON inválido." }, { status: 400 });
  }

  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Escribe exactamente "ELIMINAR MI CUENTA" para confirmar esta acción.' },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const admin = createAdminClient();
  const now = new Date().toISOString();

  if (supabase) {
    // 1. Limpia progreso y borradores propios (RLS permite delete own)
    await supabase.from("user_lesson_progress").delete().eq("user_id", user.id);
    await supabase.from("user_progress").delete().eq("user_id", user.id);

    // 2. Manejo de credenciales emitidas: revoca si el usuario lo solicitó, o anonimiza conservando validez
    const credUpdate = parsed.data.revokeCredentials
      ? {
          revoked: true,
          revoked_at: now,
          revocation_reason: "Solicitado por el titular al eliminar la cuenta.",
          recipient_display_name: "Titular anonimizado",
        }
      : {
          recipient_display_name: "Titular anonimizado",
        };
    const { error: credErr } = await supabase
      .from("issued_credentials")
      .update(credUpdate)
      .eq("user_id", user.id);
    if (credErr && !isMissingRelationError(credErr)) {
      // Continuamos la anonimización de perfil
    }

    // 3. Anonimiza perfil
    await supabase
      .from("profiles")
      .update({
        full_name: "Usuario eliminado",
        updated_at: now,
      })
      .eq("id", user.id);
  }

  // 4. Si SUPABASE_SECRET_KEY está configurada, elimina la cuenta de auth.users
  let authDeleted = false;
  if (admin) {
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (!error) authDeleted = true;
  }

  if (supabase) {
    await supabase.auth.signOut();
  }

  return NextResponse.json({
    ok: true,
    authDeleted,
    credentialsRevoked: parsed.data.revokeCredentials,
    message: authDeleted
      ? "Tu cuenta y datos personales fueron eliminados definitivamente."
      : "Tus datos de perfil y progreso fueron eliminados/anonimizados y tu sesión ha sido cerrada.",
  });
}
