import { redirect } from "next/navigation";
import { loadProfile, type ProfileRecord } from "@/lib/auth/profile";
import { readSessionUser, type SessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type AuthUser = SessionUser;

export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const supabase = await createClient();
  if (!supabase) {
    return null;
  }
  return readSessionUser(supabase);
}

export async function getOptionalUser(): Promise<AuthUser | null> {
  if (!isSupabaseConfigured()) {
    return {
      id: "demo-student",
      email: "estudiante@codepro.academy",
      fullName: "Estudiante Demo",
      avatarUrl: null,
    };
  }
  return getAuthenticatedUser();
}

export async function requireUser(nextPath = "/dashboard"): Promise<{
  user: AuthUser;
  profile: ProfileRecord;
  schemaMissing: boolean;
}> {
  const user = await getOptionalUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  const loaded = await loadProfile(user);
  return {
    user,
    profile: loaded.profile,
    schemaMissing: loaded.schemaMissing,
  };
}

export async function requireAdmin(): Promise<{
  user: AuthUser;
  profile: ProfileRecord;
}> {
  const { user, profile, schemaMissing } = await requireUser("/dashboard");
  if (schemaMissing || profile.role !== "admin") {
    redirect("/dashboard");
  }
  return { user, profile };
}
