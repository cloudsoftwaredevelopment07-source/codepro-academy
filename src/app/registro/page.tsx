import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { RegisterForm } from "@/components/auth/auth-forms";
import { BrandLogo } from "@/components/brand/logo";
import { safeInternalPath } from "@/lib/auth/safe-next";
import { getAuthenticatedUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Crear cuenta",
};

type SearchParams = Promise<{ next?: string }>;

export default async function RegistroPage({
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

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-base)] p-10 lg:flex">
        <Link href="/" className="w-fit">
          <BrandLogo />
        </Link>

        <div className="max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Acceso inmediato al laboratorio interactivo
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Aprende a programar desde cero con rigor de ingeniería.
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Al crear tu cuenta entras directamente a tu panel de estudio con sincronización
            automática en la nube para Python 3.14, Java 25 LTS y C# 14.
          </p>
          <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
            {[
              "IDE en vivo sin instalaciones: ejecuta Python en navegador y Java/C# en servidor.",
              "Pedagogía PRIMM, Ondas Semánticas y 30 conceptos en el Glosario Vivo.",
              "Certificaciones verificables Open Badges 3.0 con firma Ed25519 y PDF con QR.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>Cumplimiento Ley 787 Nicaragua · GDPR · COPPA</span>
        </div>
      </section>

      <section className="flex flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between lg:hidden">
            <Link href="/">
              <BrandLogo />
            </Link>
            <Link href="/login" className="text-xs font-medium text-blue-400 hover:text-blue-300">
              Iniciar sesión
            </Link>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl shadow-black/40 sm:p-8">
            <div className="mb-6 space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Crea tu cuenta gratis
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Exclusivo para nuevos estudiantes. Ingresarás automáticamente a tu dashboard.
              </p>
            </div>

            <RegisterForm nextPath={nextPath} />

            <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
              ¿Ya tienes cuenta en CodePro Academy?{" "}
              <Link href="/login" className="font-medium text-blue-400 hover:text-blue-300">
                Iniciar sesión
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
