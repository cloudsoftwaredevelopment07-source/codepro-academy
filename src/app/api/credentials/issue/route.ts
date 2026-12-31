import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { originFromIncomingRequest } from "@/lib/auth/get-url";
import { isMissingRelationError, loadProfile } from "@/lib/auth/profile";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { BADGE_TEMPLATES_BY_SLUG } from "@/lib/credentials/catalog";
import { issueOb3Credential } from "@/lib/credentials/ob3-issuer";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";
import { createClient } from "@/lib/supabase/server";

const issueSchema = z.object({
  templateSlug: z.string().min(2),
});

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Inicia sesión para emitir credenciales verificables a tu nombre." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON inválido." }, { status: 400 });
  }

  const parsed = issueSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Plantilla de insignia inválida." }, { status: 400 });
  }

  const template = BADGE_TEMPLATES_BY_SLUG[parsed.data.templateSlug];
  if (!template) {
    return NextResponse.json({ error: "Plantilla de credencial no encontrada." }, { status: 404 });
  }

  const summary = await getStudentProgressSummary(user.id);
  const completedSet = new Set(summary.completedSlugs);
  const missing = template.requiredLessonSlugs.filter((slug) => !completedSet.has(slug));
  if (missing.length > 0) {
    return NextResponse.json(
      {
        error: `Aún te faltan ${missing.length} lección(es) obligatoria(s) para desbloquear esta credencial.`,
        missingCount: missing.length,
      },
      { status: 409 },
    );
  }

  const origin = originFromIncomingRequest(request);
  const loadedProfile = await loadProfile(user);
  const displayName =
    loadedProfile.profile.full_name ?? user.email?.split("@")[0] ?? "Estudiante CodePro";
  const verificationCode = `cp-${template.slug.slice(4, 10)}-${randomBytes(4).toString("hex")}`;

  const issued = await issueOb3Credential({
    template,
    verificationCode,
    recipientEmail: user.email ?? `${user.id}@codepro.academy`,
    origin,
  });

  const supabase = await createClient();
  if (supabase) {
    const { error } = await supabase.from("issued_credentials").insert({
      user_id: user.id,
      template_slug: template.slug,
      verification_code: verificationCode,
      recipient_display_name: displayName,
      recipient_hash: issued.identityHash,
      recipient_salt: issued.salt,
      credential_json: issued.credential,
    });
    if (error && !isMissingRelationError(error)) {
      return NextResponse.json(
        { error: "No pudimos almacenar la credencial emitida." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({
    verificationCode,
    verifyUrl: `${origin}/verify/${verificationCode}`,
    signed: issued.signed,
    credential: issued.credential,
  });
}
