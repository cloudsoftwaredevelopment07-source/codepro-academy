import { redirect } from "next/navigation";
import { loadProfile } from "@/lib/auth/profile";
import { readSessionUser, type SessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type AuthUser = SessionUser;

export async function getOptionalUser(): Promise<AuthUser | null> {
  if (!isSupabaseConfigured()) {
    return {
      id: "local-demo-user",
      email: "demo@codepro.local",
      fullName: "Estudiante de demostración",
      avatarUrl: null,
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    return null;
  }

  return readSessionUser(supabase);
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getOptionalUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireUser();
  const loaded = await loadProfile(user);
  if (loaded.schemaMissing) {
    redirect("/dashboard");
  }
  if (loaded.profile.role !== "admin") {
    redirect("/dashboard");
  }
  return user;
}
