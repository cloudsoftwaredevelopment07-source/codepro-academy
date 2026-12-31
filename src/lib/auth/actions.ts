"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRequestOrigin } from "@/lib/auth/get-url";
import { safeInternalPath } from "@/lib/auth/safe-next";
import {
  canCreateAutonomousAccount,
  emailPasswordSchema,
  recoverSchema,
  registerSchema,
} from "@/lib/auth/schemas";

export type ActionState = {
  error?: string;
  success?: string;
};

function missingConfig(): ActionState {
  return {
    error:
      "La autenticación aún no está configurada. Faltan NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
  };
}

export async function registerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
    birthYear: formData.get("birthYear"),
    consentAccepted: formData.get("consentAccepted") === "on",
    parentalAuthorization: formData.get("parentalAuthorization") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos del formulario." };
  }

  const ageGate = canCreateAutonomousAccount(
    parsed.data.birthYear,
    Boolean(parsed.data.parentalAuthorization),
  );
  if (!ageGate.ok) {
    return { error: ageGate.message };
  }

  const supabase = await createClient();
  if (!supabase) return missingConfig();

  const origin = await getRequestOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
      data: {
        full_name: parsed.data.fullName,
        birth_year: parsed.data.birthYear,
        age_verified: true,
        consent_accepted_at: new Date().toISOString(),
      },
    },
  });

  if (error) {
    return {
      error: error.message || "No pudimos crear la cuenta. Revisa el correo o intenta más tarde.",
    };
  }

  if (!data.session) {
    return {
      success:
        "Cuenta creada. Revisa tu correo para confirmarla o inicia sesión con Google",
    };
  }

  redirect("/dashboard");
}

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = emailPasswordSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa correo y contraseña." };
  }

  const supabase = await createClient();
  if (!supabase) return missingConfig();

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message || "Correo o contraseña incorrectos." };
  }

  redirect(safeInternalPath(String(formData.get("next") ?? "/dashboard")));
}

export async function recoverAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = recoverSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Escribe un correo válido." };
  }

  const supabase = await createClient();
  if (!supabase) return missingConfig();

  const origin = await getRequestOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/perfil`,
  });

  if (error) {
    return { error: error.message || "No pudimos enviar el correo de recuperación." };
  }

  return {
    success:
      "Si el correo existe en CodePro Academy, recibirás un enlace para restablecer la contraseña.",
  };
}

export async function signInWithGoogleAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  if (!supabase) {
    redirect("/login?error=config");
  }

  const next = safeInternalPath(String(formData.get("next") ?? "/dashboard"));
  const origin = await getRequestOrigin();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      scopes: "openid email profile",
      queryParams: {
        access_type: "offline",
        prompt: "select_account",
      },
    },
  });

  if (error || !data.url) {
    redirect(`/login?error=${encodeURIComponent(error?.message ?? "google")}`);
  }

  redirect(data.url);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/");
}
