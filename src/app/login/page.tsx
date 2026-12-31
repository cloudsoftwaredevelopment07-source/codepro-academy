import Link from "next/link";
import { redirect } from "next/navigation";
import { Code2, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/auth/auth-forms";
import { BrandLogo } from "@/components/brand/logo";
import { readableAuthError } from "@/lib/auth/errors";
import { safeInternalPath } from "@/lib/auth/safe-next";
import { getAuthenticatedUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Iniciar sesión",
};

type SearchParams = Promise<{ next?: string; error?: string; description?: string }>;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await getAuthenticatedUser();
  const params = await searchParams;
  const nextPath = safeInternalPath(params.next, "/dashboard");

  if (user) {
    redirect(nextPath);
  }

  const initialError = readableAuthError(params.error, params.description) ?? undefined;

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-base)] p-10 lg:flex">
        <Link href="/" className="w-fit">
          <BrandLogo />
        </Link>

        <div className="max-w-lg space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            Tu progreso se sincroniza automáticamente
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Retoma exactamente en la lección donde lo dejaste.
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Tus borradores de código, predicciones PRIMM, historial de pruebas y avance de
            certificaciones permanecen listos en cualquier dispositivo.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>Sesión cifrada con Supabase Auth PKCE</span>
        </div>
      </section>

      <section className="flex flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between lg:hidden">
            <Link href="/">
              <BrandLogo />
            </Link>
            <Link href="/registro" className="text-xs font-medium text-blue-400 hover:text-blue-300">
              Crear cuenta
            </Link>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl shadow-black/40 sm:p-8">
            <div className="mb-6 space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Iniciar sesión
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Ingresa con tu cuenta existente para abrir tu laboratorio.
              </p>
            </div>

            <LoginForm nextPath={nextPath} initialError={initialError} />

            <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
              ¿Aún no tienes cuenta?{" "}
              <Link href="/registro" className="font-medium text-blue-400 hover:text-blue-300">
                Crear cuenta
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
