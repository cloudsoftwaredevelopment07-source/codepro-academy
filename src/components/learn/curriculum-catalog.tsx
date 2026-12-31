"use client";

import * as Accordion from "@radix-ui/react-accordion";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown, Clock, Layers } from "lucide-react";
import type { CurriculumModule, Language, Lesson } from "@/content/schemas";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

const LANG_FILTERS: { id: "all" | Language; label: string }[] = [
  { id: "all", label: "Todas las rutas (M0–M7)" },
  { id: "python", label: "Python 3.14" },
  { id: "java", label: "Java 25 LTS (JEP 512)" },
  { id: "csharp", label: "C# 14 (.NET 10)" },
];

const LANG_TONE: Record<Language, "python" | "java" | "csharp"> = {
  python: "python",
  java: "java",
  csharp: "csharp",
};

const LANG_NAME: Record<Language, string> = {
  python: "Python 3.14",
  java: "Java 25",
  csharp: "C# 14",
};

export function CurriculumCatalog({
  modules,
  lessonsBySlug,
  completedSlugs,
}: {
  modules: CurriculumModule[];
  lessonsBySlug: Record<string, Lesson>;
  completedSlugs: string[];
}) {
  const [filter, setFilter] = useState<"all" | Language>("all");
  const completedSet = new Set(completedSlugs);

  const visibleModules =
    filter === "all"
      ? modules
      : modules.filter((mod) => mod.languages.includes(filter));

  const defaultOpen = visibleModules
    .filter((m) => m.sections.length > 0)
    .map((m) => m.slug);

  return (
    <div className="space-y-6">
      {/* Filtros por ruta / lenguaje */}
      <div className="flex flex-wrap items-center gap-2">
        {LANG_FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={cn(
              "rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
              filter === item.id
                ? "border-blue-500/60 bg-blue-500/15 text-blue-200"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Acordeón de Módulos -> Secciones -> Lecciones */}
      <Accordion.Root type="multiple" defaultValue={defaultOpen} className="space-y-4">
        {visibleModules.map((mod) => {
          const allModLessons = mod.sections
            .flatMap((s) => s.lessonSlugs)
            .map((slug) => lessonsBySlug[slug])
            .filter((item): item is Lesson => Boolean(item));
          const doneCount = allModLessons.filter((l) => completedSet.has(l.slug)).length;
          const pct =
            allModLessons.length > 0
              ? Math.round((doneCount / allModLessons.length) * 100)
              : 0;

          return (
            <Accordion.Item
              key={mod.slug}
              value={mod.slug}
              className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            >
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full flex-col gap-3 p-5 text-left transition-colors hover:bg-[var(--bg-surface-2)]/60 sm:flex-row sm:items-center sm:justify-between cursor-pointer">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-7 min-w-9 items-center justify-center rounded-md border border-blue-500/30 bg-blue-500/10 px-2 font-mono text-xs font-bold text-blue-300">
                        {mod.code}
                      </span>
                      <Badge>{mod.level}</Badge>
                      {mod.languages.map((lang) => (
                        <Badge key={lang} tone={LANG_TONE[lang]}>
                          {LANG_NAME[lang]}
                        </Badge>
                      ))}
                    </div>
                    <h2 className="text-base font-bold text-[var(--text-primary)] sm:text-lg">
                      {mod.title}
                    </h2>
                    <p className="max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)]">
                      {mod.summary}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <div className="w-32 space-y-1">
                      <div className="flex justify-between font-mono text-[11px] text-[var(--text-muted)]">
                        <span>
                          {allModLessons.length > 0
                            ? `${doneCount}/${allModLessons.length} lecciones`
                            : "Ruta avanzada"}
                        </span>
                        {allModLessons.length > 0 ? <span>{pct}%</span> : null}
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-base)]">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-data-[state=open]:rotate-180"
                      aria-hidden="true"
                    />
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>

              <Accordion.Content className="border-t border-[var(--border-subtle)] bg-[var(--bg-base)]/60 px-5 py-4">
                {mod.sections.length === 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--border-strong)] p-4 text-xs text-[var(--text-secondary)]">
                    <div className="space-y-1">
                      <p className="font-semibold text-[var(--text-primary)]">
                        Competencias clave del módulo {mod.code}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {mod.competencies.map((comp) => (
                          <span
                            key={comp}
                            className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[11px]"
                          >
                            <Layers className="h-3 w-3 text-blue-400" aria-hidden="true" />
                            {comp}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      Disponible al completar M0–M3
                    </span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {mod.sections.map((section) => (
                      <div key={section.slug} className="space-y-2.5">
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                            {section.title}
                          </h3>
                          <p className="text-xs text-[var(--text-muted)]">{section.description}</p>
                        </div>

                        <div className="grid gap-2">
                          {section.lessonSlugs.map((lessonSlug) => {
                            const lesson = lessonsBySlug[lessonSlug];
                            if (!lesson) return null;
                            const done = completedSet.has(lesson.slug);
                            return (
                              <Link
                                key={lesson.slug}
                                href={`/aprender/${mod.slug}/${lesson.slug}`}
                                className="group flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 transition-colors hover:border-blue-500/40 hover:bg-[var(--bg-surface-2)]"
                              >
                                <div className="flex min-w-0 items-center gap-3">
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
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-blue-200">
                                      {lesson.order}. {lesson.title}
                                    </p>
                                    <p className="truncate text-xs text-[var(--text-secondary)]">
                                      {lesson.subtitle}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2.5 text-xs text-[var(--text-muted)]">
                                  <Badge tone={LANG_TONE[lesson.language]}>
                                    {LANG_NAME[lesson.language]}
                                  </Badge>
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                    {lesson.durationMin} min
                                  </span>
                                  <ArrowRight
                                    className="h-4 w-4 text-blue-400 transition-transform group-hover:translate-x-0.5"
                                    aria-hidden="true"
                                  />
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Accordion.Content>
            </Accordion.Item>
          );
        })}
      </Accordion.Root>
    </div>
  );
}
