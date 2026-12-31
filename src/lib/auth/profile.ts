import type { SessionUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export type UiPreferences = {
  fontSize: number;
  ligatures: boolean;
  highContrast: boolean;
  theme: "dark" | "light";
};

export type ProfileRecord = {
  full_name: string | null;
  avatar_url: string | null;
  preferred_track: string | null;
  role: string;
  ui_prefs: UiPreferences;
};

export type ProfileLoadResult = {
  profile: ProfileRecord;
  schemaMissing: boolean;
};

export const DEFAULT_UI_PREFS: UiPreferences = {
  fontSize: 15,
  ligatures: false,
  highContrast: false,
  theme: "dark",
};

export function isMissingRelationError(
  error: { code?: string; message?: string } | null,
): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const message = error.message ?? "";
  return /could not find the table|does not exist|schema cache/i.test(message);
}

export function profileFromSession(user: SessionUser): ProfileRecord {
  return {
    full_name: user.fullName ?? null,
    avatar_url: user.avatarUrl ?? null,
    preferred_track: "python-3-14",
    role: "student",
    ui_prefs: DEFAULT_UI_PREFS,
  };
}

function parseUiPrefs(raw: unknown): UiPreferences {
  if (!raw || typeof raw !== "object") return DEFAULT_UI_PREFS;
  const obj = raw as Record<string, unknown>;
  return {
    fontSize: typeof obj.fontSize === "number" ? obj.fontSize : DEFAULT_UI_PREFS.fontSize,
    ligatures: typeof obj.ligatures === "boolean" ? obj.ligatures : DEFAULT_UI_PREFS.ligatures,
    highContrast:
      typeof obj.highContrast === "boolean" ? obj.highContrast : DEFAULT_UI_PREFS.highContrast,
    theme: obj.theme === "light" ? "light" : "dark",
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
      preferred_track: data.preferred_track ?? "python-3-14",
      role: data.role ?? "student",
      ui_prefs: parseUiPrefs(data.ui_prefs),
    },
    schemaMissing: false,
  };
}
