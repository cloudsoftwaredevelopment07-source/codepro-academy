"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BookOpen, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ROADMAP_MODULES, type LanguageKey } from "@/lib/curriculum/roadmap";
import { cn } from "@/lib/cn";

type FilterValue = "all" | LanguageKey;

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: "all", label: "Todos los módulos (M0–M7)" },
  { value: "python", label: "Python 3.14" },
  { value: "java", label: "Java 25 LTS" },
  { value: "csharp", label: "C# 14 (.NET 10)" },
];

const LANG_LABEL: Record<LanguageKey, { text: string; tone: "python" | "java" | "csharp" }> = {
  python: { text: "Python 3.14", tone: "python" },
  java: { text: "Java 25", tone: "java" },
  csharp: { text: "C# 14", tone: "csharp" },
};

export function RoadmapExplorer() {
  const [filter, setFilter] = useState<FilterValue>("all");

  const filtered =
    filter === "all"
      ? ROADMAP_MODULES
      : ROADMAP_MODULES.filter((mod) => mod.languages.includes(filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((item) => {
          const active = filter === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={cn(
                "rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                active
                  ? "border-blue-500/60 bg-blue-500/15 text-blue-200"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {filtered.map((mod) => {
          const firstLesson = mod.sections[0]?.lessons[0];
          const lessonCount = mod.sections.reduce((acc, s) => acc + s.lessons.length, 0);
          return (
            <article
              key={mod.slug}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-all hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-2)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 min-w-10 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 px-2 font-mono text-xs font-bold text-blue-300">
                    {mod.code}
                  </span>
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">
                    {mod.level}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-semibold leading-snug text-[var(--text-primary)]">
                    {mod.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {mod.summary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {mod.languages.map((lang) => (
                    <Badge key={lang} tone={LANG_LABEL[lang].tone}>
                      {LANG_LABEL[lang].text}
                    </Badge>
                  ))}
                </div>

                <ul className="space-y-1 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
                  {mod.competencies.map((comp) => (
                    <li key={comp} className="flex items-center gap-2">
                      <Layers className="h-3 w-3 shrink-0 text-blue-400" aria-hidden="true" />
                      <span>{comp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  {lessonCount > 0 ? `${lessonCount} lecciones listas` : "Ruta planificada"}
                </span>
                {firstLesson ? (
                  <Link
                    href={`/aprender/${mod.slug}/${firstLesson.slug}`}
                    className="inline-flex items-center gap-1 font-medium text-blue-400 transition-transform group-hover:translate-x-0.5 hover:text-blue-300"
                  >
                    Abrir
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ) : (
                  <Link
                    href="/aprender"
                    className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Ver mapa
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
