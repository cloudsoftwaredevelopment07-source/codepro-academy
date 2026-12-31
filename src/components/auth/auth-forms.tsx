"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import {
  loginAction,
  recoverAction,
  registerAction,
  type ActionState,
} from "@/lib/auth/actions";
import { AuthAlert } from "@/components/auth/auth-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";

const INITIAL_STATE: ActionState = {};

function GoogleOAuthButton({
  nextPath = "/dashboard",
  label = "Continuar con Google",
}: {
  nextPath?: string;
  label?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);

  async function handleGoogleLogin() {
    setOauthError(null);
    const supabase = createClient();
    if (!supabase) {
      setOauthError(
        "Falta configurar las credenciales públicas de Supabase en el entorno.",
      );
      return;
    }

    setLoading(true);
    try {
      const origin = window.location.origin;
      const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            prompt: "select_account",
          },
        },
      });
      if (error) {
        setOauthError(error.message);
        setLoading(false);
      }
    } catch {
      setOauthError("No pudimos iniciar la conexión con Google. Inténtalo nuevamente.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2.5">
      <Button
        type="button"
        variant="secondary"
        size="lg"
        className="w-full justify-center font-medium"
        disabled={loading}
        onClick={handleGoogleLogin}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
            />
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.76 2.91c2.2-2.03 3.66-5.02 3.66-8.73Z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84Z"
            />
            <path
              fill="#34A853"
              d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.76-2.91c-1.08.72-2.45 1.16-4.17 1.16-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
            />
          </svg>
        )}
        <span>{loading ? "Conectando con Google..." : label}</span>
      </Button>
      {oauthError ? <AuthAlert tone="error" message={oauthError} /> : null}
    </div>
  );
}

export function RegisterForm({ nextPath = "/dashboard" }: { nextPath?: string }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(registerAction, INITIAL_STATE);

  useEffect(() => {
    if (state.redirectTo) {
      router.refresh();
      router.replace(state.redirectTo);
    }
  }, [router, state.redirectTo]);

  return (
    <div className="space-y-5">
      <GoogleOAuthButton nextPath={nextPath} label="Continuar con Google" />

      <div className="relative flex items-center justify-center">
        <div className="h-px w-full bg-[var(--border-subtle)]" />
        <span className="absolute bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-muted)]">
          o crea tu cuenta con correo
        </span>
      </div>

      {state.error ? <AuthAlert tone="error" message={state.error} /> : null}
      {state.notice ? (
        <AuthAlert
          tone="success"
          title="Revisa tu correo electrónico"
          message={state.notice}
        />
      ) : null}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={nextPath} />

        <div className="space-y-1.5">
          <label
            htmlFor="register-full-name"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Nombre completo
          </label>
          <Input
            id="register-full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            placeholder="Ej. Ana Morales"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Correo electrónico
          </label>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="tu@correo.com"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-password"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Contraseña (mínimo 8 caracteres)
          </label>
          <Input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="Crea una contraseña segura"
          />
        </div>

        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          <input
            type="checkbox"
            name="acceptPolicy"
            required
            defaultChecked
            className="mt-0.5 h-4 w-4 rounded border-[var(--border-strong)] bg-[var(--bg-base)] accent-blue-600"
          />
          <span>
            Acepto la{" "}
            <Link href="/privacidad" className="text-blue-400 underline hover:text-blue-300">
              Política de Privacidad
            </Link>{" "}
            y los{" "}
            <Link href="/terminos" className="text-blue-400 underline hover:text-blue-300">
              Términos de Uso
            </Link>{" "}
            de CodePro Academy.
          </span>
        </label>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Creando cuenta e ingresando...</span>
            </>
          ) : (
            <>
              <span>Crear cuenta gratis</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>
    </div>
  );
}

export function LoginForm({
  nextPath = "/dashboard",
  initialError,
}: {
  nextPath?: string;
  initialError?: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(loginAction, INITIAL_STATE);

  useEffect(() => {
    if (state.redirectTo) {
      router.refresh();
      router.replace(state.redirectTo);
    }
  }, [router, state.redirectTo]);

  return (
    <div className="space-y-5">
      <GoogleOAuthButton nextPath={nextPath} label="Continuar con Google" />

      <div className="relative flex items-center justify-center">
        <div className="h-px w-full bg-[var(--border-subtle)]" />
        <span className="absolute bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-muted)]">
          o ingresa con tu cuenta
        </span>
      </div>

      {initialError && !state.error ? <AuthAlert tone="error" message={initialError} /> : null}
      {state.error ? <AuthAlert tone="error" message={state.error} /> : null}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={nextPath} />

        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Correo electrónico
          </label>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="tu@correo.com"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Contraseña
            </label>
            <Link
              href="/recuperar-contrasena"
              className="text-xs text-blue-400 hover:text-blue-300"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Tu contraseña"
          />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Verificando acceso...</span>
            </>
          ) : (
            <>
              <span>Iniciar sesión</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>
    </div>
  );
}

export function RecoveryForm() {
  const [state, formAction, pending] = useActionState(recoverAction, INITIAL_STATE);

  return (
    <div className="space-y-4">
      {state.error ? <AuthAlert tone="error" message={state.error} /> : null}
      {state.notice ? <AuthAlert tone="success" message={state.notice} /> : null}

      <form action={formAction} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="recovery-email"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Correo electrónico registrado
          </label>
          <Input
            id="recovery-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="tu@correo.com"
          />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Enviando enlace...</span>
            </>
          ) : (
            <span>Enviar enlace de recuperación</span>
          )}
        </Button>
      </form>
    </div>
  );
}
