import Link from "next/link";
import { Award, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { loadProfile } from "@/lib/auth/profile";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Certificados Open Badges 3.0",
};

export default async function CertificadosPage() {
  const user = await getAuthenticatedUser();
  const loaded = user ? await loadProfile(user) : null;
  const profile = loaded?.profile ?? null;
  const summary = await getStudentProgressSummary(user?.id ?? null);

  return (
    <AppShell
      user={
        user
          ? {
              id: user.id,
              email: user.email ?? "",
              fullName: profile?.full_name ?? user.email?.split("@")[0] ?? "Estudiante",
            }
          : null
      }
      completedLessonSlugs={summary.completedSlugs}
    >
      <div className="space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Billetera de Credenciales Verificables
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Certificaciones Open Badges 3.0 & W3C VC 2.0
          </h1>
          <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
            Completa los módulos y laboratorios evaluados para emitir insignias firmadas con Ed25519,
            PNG horneado con metadatos iTXt y diploma PDF con código QR verificable.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {[
            {
              title: "Fundamentos de Programación en Python 3.14",
              alignment: "DigComp 3.0 · CS2023 · SFIA 9 PROG N2",
              requirement: "Completa M0, M1 y M2 con evaluación aprobada.",
            },
            {
              title: "Transferencia Multi-Lenguaje: Python → Java 25 & C# 14",
              alignment: "CS2023 · SFIA 9 PROG N3",
              requirement: "Completa M3 y el Laboratorio de Falsos Amigos (FCC).",
            },
          ].map((badge) => (
            <div
              key={badge.title}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge tone="success">Open Badges 3.0</Badge>
              </div>
              <h2 className="text-base font-semibold">{badge.title}</h2>
              <p className="text-xs text-[var(--text-secondary)]">{badge.requirement}</p>
              <p className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                {badge.alignment}
              </p>
              <Button asChild variant="secondary" size="sm">
                <Link href="/aprender">Ir al currículo</Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
