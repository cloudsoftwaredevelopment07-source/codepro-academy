import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { loadProfile } from "@/lib/auth/profile";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { ROADMAP_MODULES } from "@/lib/curriculum/roadmap";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Currículo interactivo",
};

export default async function AprenderPage() {
  const user = await getAuthenticatedUser();
  const loaded = user ? await loadProfile(user) : null;
  const profile = loaded?.profile ?? null;
  const summary = await getStudentProgressSummary(user?.id ?? null);
  const completedSet = new Set(summary.completedSlugs);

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
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
            Currículo M0 → M7
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Ruta completa de programación profesional
          </h1>
          <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
            Avanza secuencialmente desde pensamiento computacional y Python 3.14 hasta transferencia
            semántica en Java 25 LTS y C# 14 (.NET 10).
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {ROADMAP_MODULES.map((mod) => {
            const lessons = mod.sections.flatMap((s) => s.lessons);
            const doneCount = lessons.filter((l) => completedSet.has(l.slug)).length;

            return (
              <section
                key={mod.slug}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 min-w-10 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 px-2 font-mono text-xs font-bold text-blue-300">
                      {mod.code}
                    </span>
                    <Badge>{mod.level}</Badge>
                  </div>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {lessons.length > 0 ? `${doneCount}/${lessons.length} completadas` : "Próximamente"}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-semibold">{mod.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {mod.summary}
                </p>

                {lessons.length > 0 ? (
                  <ul className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                    {lessons.map((lesson) => {
                      const done = completedSet.has(lesson.slug);
                      return (
                        <li key={lesson.slug}>
                          <Link
                            href={`/aprender/${mod.slug}/${lesson.slug}`}
                            className="flex items-center justify-between gap-3 rounded-xl border border-transparent bg-[var(--bg-base)] px-3.5 py-2.5 text-sm transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-2)]"
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              {done ? (
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0 text-emerald-400"
                                  aria-hidden="true"
                                />
                              ) : (
                                <BookOpen
                                  className="h-4 w-4 shrink-0 text-blue-400"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="truncate font-medium">{lesson.title}</span>
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-[var(--text-muted)]">
                              <span>{lesson.durationMin} min</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </section>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
