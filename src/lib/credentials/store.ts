import { isMissingRelationError } from "@/lib/auth/profile";
import { BADGE_TEMPLATES_BY_SLUG, type BadgeTemplate } from "@/lib/credentials/catalog";
import {
  issueOb3Credential,
  verifyOb3Credential,
  type Ob3CredentialDocument,
} from "@/lib/credentials/ob3-issuer";
import { createClient } from "@/lib/supabase/server";

export interface PublicCredentialRecord {
  verificationCode: string;
  template: BadgeTemplate;
  recipientDisplayName: string;
  credentialJson: Ob3CredentialDocument;
  revoked: boolean;
  revokedAt: string | null;
  revocationReason: string | null;
  issuedAt: string;
  isDemo?: boolean;
  cryptoVerification: {
    verified: boolean;
    reason: string;
  };
}

const DEMO_CREDENTIALS: Record<
  string,
  { templateSlug: string; recipientName: string; email: string; issuedAt: string }
> = {
  "demo-ob3-python-fundamentos": {
    templateSlug: "ob3-python-fundamentos",
    recipientName: "Ana Sofía Morales",
    email: "ana.morales@demo.codepro.academy",
    issuedAt: "2026-12-15T16:00:00.000Z",
  },
  "demo-ob3-puente-multilenguaje": {
    templateSlug: "ob3-puente-multilenguaje",
    recipientName: "Carlos Eduardo Mejía",
    email: "carlos.mejia@demo.codepro.academy",
    issuedAt: "2026-12-20T16:00:00.000Z",
  },
};

export async function listUserCredentials(
  userId: string,
  origin?: string,
): Promise<PublicCredentialRecord[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("issued_credentials")
      .select(
        "verification_code, template_slug, recipient_display_name, credential_json, revoked, revoked_at, revocation_reason, issued_at",
      )
      .eq("user_id", userId)
      .order("issued_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    const results: PublicCredentialRecord[] = [];
    for (const row of data as Array<{
      verification_code: string;
      template_slug: string;
      recipient_display_name: string;
      credential_json: Ob3CredentialDocument;
      revoked: boolean;
      revoked_at: string | null;
      revocation_reason: string | null;
      issued_at: string;
    }>) {
      const template = BADGE_TEMPLATES_BY_SLUG[row.template_slug];
      if (!template) continue;
      const cryptoVerification = await verifyOb3Credential(row.credential_json, origin);
      results.push({
        verificationCode: row.verification_code,
        template,
        recipientDisplayName: row.recipient_display_name,
        credentialJson: row.credential_json,
        revoked: Boolean(row.revoked),
        revokedAt: row.revoked_at,
        revocationReason: row.revocation_reason,
        issuedAt: row.issued_at,
        isDemo: false,
        cryptoVerification,
      });
    }
    return results;
  } catch {
    return [];
  }
}

export async function getPublicCredentialByCode(
  code: string,
  origin?: string,
): Promise<PublicCredentialRecord | null> {
  const supabase = await createClient();
  if (supabase) {
    try {
      const { data, error } = await supabase.rpc("get_public_credential", {
        p_code: code,
      });

      if (!error && Array.isArray(data) && data.length > 0) {
        const row = data[0] as {
          verification_code: string;
          template_slug: string;
          recipient_display_name: string;
          credential_json: Ob3CredentialDocument;
          revoked: boolean;
          revoked_at: string | null;
          revocation_reason: string | null;
          issued_at: string;
        };
        const template = BADGE_TEMPLATES_BY_SLUG[row.template_slug];
        if (template) {
          const cryptoVerification = await verifyOb3Credential(row.credential_json, origin);
          return {
            verificationCode: row.verification_code,
            template,
            recipientDisplayName: row.recipient_display_name,
            credentialJson: row.credential_json,
            revoked: Boolean(row.revoked),
            revokedAt: row.revoked_at,
            revocationReason: row.revocation_reason,
            issuedAt: row.issued_at,
            isDemo: false,
            cryptoVerification,
          };
        }
      } else if (error && !isMissingRelationError(error)) {
        // Continúa hacia credenciales demo verificables
      }
    } catch {
      // Fallback limpio a demo verificable
    }
  }

  const demo = DEMO_CREDENTIALS[code];
  if (!demo) return null;

  const template = BADGE_TEMPLATES_BY_SLUG[demo.templateSlug];
  if (!template) return null;

  const issued = await issueOb3Credential({
    template,
    verificationCode: code,
    recipientEmail: demo.email,
    recipientSalt: "codepro-demo-salt-2026",
    validFromIso: demo.issuedAt,
    origin,
  });

  const cryptoVerification = await verifyOb3Credential(issued.credential, origin);

  return {
    verificationCode: code,
    template,
    recipientDisplayName: demo.recipientName,
    credentialJson: issued.credential,
    revoked: false,
    revokedAt: null,
    revocationReason: null,
    issuedAt: demo.issuedAt,
    isDemo: true,
    cryptoVerification,
  };
}
