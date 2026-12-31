import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Flame,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/require-user";
import { ROADMAP_MODULES, TRACK_METADATA } from "@/lib/curriculum/roadmap";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const { user, profile } = await requireUser("/dashboard");
  const summary = await getStudentProgressSummary(user.id);

  const firstName =
    (profile.full_name ?? user.email?.split("@")[0] ?? "Estudiante").split(/\s+/)[0] ??
    "Estudiante";

  const allLessons = ROADMAP_MODULES.flatMap((mod) =>
    mod.sections.flatMap((sec) => sec.lessons.map((l) => ({ ...l, moduleSlug: mod.slug }))),
  );
  const completedSet = new Set(summary.completedSlugs);
  const totalReadyLessons = allLessons.length;
  const completedCount = summary.completedSlugs.length;
  const overallPercent =
    totalReadyLessons > 0 ? Math.round((completedCount / totalReadyLessons) * 100) : 0;

  return (
    <AppShell
      user={{
        id: user.id,
        email: user.email ?? "",
        fullName: profile.full_name ?? firstName,
      }}
      completedLessonSlugs={summary.completedSlugs}
    >
      <div className="space-y-6">
        {/* Cabecera de bienvenida */}
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
              Panel de estudio
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Hola, {firstName}. Listo para construir código real.
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Tu avance y borradores se sincronizan automáticamente en segundo plano con tu cuenta.
            </p>
          </div>
          <Button asChild>
            <Link href={`/aprender/${summary.lastModuleSlug}/${summary.lastLessonSlug}`}>
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              <span>Abrir laboratorio</span>
            </Link>
          </Button>
        </section>

        {/* Tarjeta destacada Continuar donde lo dejaste + Estadísticas */}
        <section className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
          <div className="flex flex-col justify-between rounded-2xl border border-blue-500/30 bg-gradient-to-br from-[#141a2b] via-[#121622] to-[#11131b] p-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="python">Continuar donde lo dejaste</Badge>
                <span className="text-xs text-[var(--text-muted)]">
                  Avance general: {overallPercent}%
                </span>
              </div>
              <h2 className="text-xl font-bold text-white sm:text-2xl">
                {summary.lastLessonTitle}
              </h2>
              <p className="max-w-xl text-sm text-[var(--text-secondary)]">
                Sigue la secuencia PRIMM, prueba tus hipótesis en el editor CodeMirror 6 y avanza
                paso a paso por el currículo M0–M7.
              </p>
            </div>

            <div className="mt-6 space-y-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all"
                  style={{ width: `${Math.max(overallPercent, 4)}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[var(--text-secondary)]">
                  {completedCount} de {totalReadyLessons} lecciones interactivas completadas
                </span>
                <Button asChild size="sm">
                  <Link href={`/aprender/${summary.lastModuleSlug}/${summary.lastLessonSlug}`}>
                    <span>Retomar lección</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 xl:grid-cols-1">
            <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Lecciones completadas</p>
                <p className="mt-1 text-2xl font-bold">{completedCount}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Días de práctica</p>
                <p className="mt-1 text-2xl font-bold">{summary.streakDays}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
                <Flame className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Insignias OB 3.0</p>
                <p className="mt-1 text-2xl font-bold">{summary.issuedBadgesCount}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                <Award className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </div>
        </section>

        {/* Progreso visual por ruta (Python / Java / C#) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Progreso por ruta de lenguaje</h2>
            <Link href="/aprender" className="text-xs font-medium text-blue-400 hover:text-blue-300">
              Ver todos los módulos →
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {TRACK_METADATA.map((track) => {
              const langKey =
                track.accent === "python" ? "python" : track.accent === "java" ? "java" : "csharp";
              const trackLessons = allLessons.filter((l) => l.language === langKey);
              const done = trackLessons.filter((l) => completedSet.has(l.slug)).length;
              const pct =
                trackLessons.length > 0 ? Math.round((done / trackLessons.length) * 100) : 0;

              const barColor =
                track.accent === "python"
                  ? "bg-blue-500"
                  : track.accent === "java"
                    ? "bg-orange-500"
                    : "bg-purple-500";

              return (
                <div
                  key={track.slug}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={track.accent}>{track.name}</Badge>
                      <span className="font-mono text-xs text-[var(--text-muted)]">{pct}%</span>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {track.tagline}
                    </p>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-2)]">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${Math.max(pct, 3)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {done} / {trackLessons.length} lecciones completadas · {track.modulesCount}{" "}
                      módulos en ruta
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Accesos rápidos */}
        <section className="grid gap-4 md:grid-cols-3">
          {[
            {
              href: "/aprender",
              title: "Catálogo M0–M7",
              desc: "Explora módulos, secciones y el ciclo PRIMM interactivo.",
              icon: BookOpen,
            },
            {
              href: "/glosario",
              title: "Glosario Vivo (30 términos)",
              desc: "Busca analogías, límites técnicos y comparativas en 3 lenguajes.",
              icon: BookMarked,
            },
            {
              href: "/certificados",
              title: "Billetera Open Badges 3.0",
              desc: "Consulta requisitos de insignias, descarga PDF con QR y comparte en LinkedIn.",
              icon: Sparkles,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group flex items-start gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-2)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-blue-300">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {card.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </section>
      </div>
    </AppShell>
  );
}
