import type { User } from "@supabase/supabase-js";
import type { createClient } from "@/lib/supabase/server";

type ServerClient = NonNullable<Awaited<ReturnType<typeof createClient>>>;

export type SessionUser = {
  id: string;
  email: string | null;
  fullName?: string | null;
  avatarUrl?: string | null;
};

function metadataString(user: User, key: string): string | null {
  const value = user.user_metadata?.[key];
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

export function sessionUserFromAuthUser(user: User): SessionUser {
  return {
    id: user.id,
    email: user.email ?? null,
    fullName: metadataString(user, "full_name") ?? metadataString(user, "name"),
    avatarUrl: metadataString(user, "avatar_url") ?? metadataString(user, "picture"),
  };
}

export async function readSessionUser(supabase: ServerClient): Promise<SessionUser | null> {
  try {
    const getClaims = supabase.auth.getClaims?.bind(supabase.auth);
    if (typeof getClaims === "function") {
      const { data } = await getClaims();
      const subject = data?.claims?.sub;
      if (typeof subject === "string" && subject.length > 0) {
        const emailClaim = data?.claims?.email;
        const metadata = data?.claims?.user_metadata;
        const meta =
          metadata && typeof metadata === "object" ? (metadata as Record<string, unknown>) : {};
        return {
          id: subject,
          email: typeof emailClaim === "string" ? emailClaim : null,
          fullName:
            typeof meta.full_name === "string"
              ? meta.full_name
              : typeof meta.name === "string"
                ? meta.name
                : null,
          avatarUrl:
            typeof meta.avatar_url === "string"
              ? meta.avatar_url
              : typeof meta.picture === "string"
                ? meta.picture
                : null,
        };
      }
    }
  } catch {
    // getClaims puede fallar si el proyecto aún usa un secreto simétrico o JWKS incompleto.
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return null;
  }
  return sessionUserFromAuthUser(userData.user);
}
