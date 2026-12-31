import type { SessionUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export type ProfileRecord = {
  full_name: string | null;
  avatar_url: string | null;
  preferred_track: string | null;
  role: string | null;
  ui_prefs: unknown;
};

export type ProfileLoadResult = {
  profile: ProfileRecord;
  schemaMissing: boolean;
};

export function isMissingRelationError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const message = error.message ?? "";
  return /could not find the table|does not exist|schema cache/i.test(message);
}

export function profileFromSession(user: SessionUser): ProfileRecord {
  return {
    full_name: user.fullName ?? null,
    avatar_url: user.avatarUrl ?? null,
    preferred_track: null,
    role: "student",
    ui_prefs: null,
  };
}

export async function loadProfile(user: SessionUser): Promise<ProfileLoadResult> {
  const fallback = { profile: profileFromSession(user), schemaMissing: false };
  const supabase = await createClient();
  if (!supabase) {
    return fallback;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, preferred_track, role, ui_prefs")
    .eq("id", user.id)
    .maybeSingle();

  if (error && isMissingRelationError(error)) {
    return { profile: profileFromSession(user), schemaMissing: true };
  }

  if (!data) {
    return fallback;
  }

  return {
    profile: {
      full_name: data.full_name ?? user.fullName ?? null,
      avatar_url: user.avatarUrl ?? null,
      preferred_track: data.preferred_track ?? null,
      role: data.role ?? "student",
      ui_prefs: data.ui_prefs ?? null,
    },
    schemaMissing: false,
  };
}
