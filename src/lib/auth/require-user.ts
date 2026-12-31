import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export type AuthUser = {
  id: string;
  email: string | null;
};

export async function getOptionalUser(): Promise<AuthUser | null> {
  if (!isSupabaseConfigured()) {
    // Sin Supabase, la academia sigue usable en modo demostración local.
    return { id: "local-demo-user", email: "demo@codepro.local" };
  }

  const supabase = await createClient();
  if (!supabase) {
    return null;
  }

  const { data: claimsData } = await supabase.auth.getClaims();
  const subject = claimsData?.claims?.sub;
  if (typeof subject === "string" && subject.length > 0) {
    const emailClaim = claimsData?.claims?.email;
    return {
      id: subject,
      email: typeof emailClaim === "string" ? emailClaim : null,
    };
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return null;
  }

  return {
    id: userData.user.id,
    email: userData.user.email ?? null,
  };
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
  const supabase = await createClient();
  if (!supabase) {
    redirect("/dashboard");
  }

  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!data || data.role !== "admin") {
    redirect("/dashboard");
  }

  return user;
}
