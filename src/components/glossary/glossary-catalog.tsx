"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookMarked,
  Code2,
  Lightbulb,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import type { GlossaryTerm, Language } from "@/content/schemas";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";

function normalizeSpanish(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const CATEGORIES = [
  "Todas",
  "Fundamentos",
  "Memoria y Tipos",
  "Control de Flujo",
  "Funciones y Estructuras",
  "Puente Multi-Lenguaje",
  "Calidad y Pruebas",
] as const;

const MODULES_FILTER = ["Todos", "M0", "M1", "M2", "M3", "M5"] as const;

export function GlossaryCatalog({
  terms,
  initialQuery = "",
}: {
  terms: GlossaryTerm[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<string>("Todas");
  const [moduleCode, setModuleCode] = useState<string>("Todos");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    terms[0]?.slug ?? null,
  );
  const [codeLang, setCodeLang] = useState<Language>("python");

  const filtered = useMemo(() => {
    const q = normalizeSpanish(query.trim());
    return terms.filter((item) => {
      if (category !== "Todas" && item.category !== category) return false;
      if (moduleCode !== "Todos" && item.moduleCode !== moduleCode) return false;
      if (!q) return true;
      const haystack = normalizeSpanish(
        `${item.term} ${item.shortDefinition} ${item.analogy} ${item.technicalDefinition} ${item.commonMistake}`,
      );
      return haystack.includes(q);
    });
  }, [terms, query, category, moduleCode]);

  const activeTerm =
    filtered.find((item) => item.slug === selectedSlug) ?? filtered[0] ?? null;

  return (
    <div className="space-y-5">
      {/* Buscador instantáneo y filtros */}
      <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar en español: variable, pila, falso amigo, pytest, JEP 512..."
            aria-label="Buscar términos en el glosario"
            className="pl-10 pr-10"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                category === cat
                  ? "border-blue-500/50 bg-blue-500/15 text-blue-200"
                  : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[var(--text-muted)]">Módulo:</span>
            {MODULES_FILTER.map((mod) => (
              <button
                key={mod}
                type="button"
                onClick={() => setModuleCode(mod)}
                className={cn(
                  "rounded-md border px-2 py-0.5 font-mono text-[11px] cursor-pointer",
                  moduleCode === mod
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                    : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)]",
                )}
              >
                {mod}
              </button>
            ))}
          </div>
          <span className="text-[var(--text-muted)]">
            {filtered.length} de {terms.length} términos
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-sm font-semibold">No encontramos términos que coincidan con &ldquo;{query}&rdquo;.</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Prueba con otra palabra clave o limpia los filtros de categoría y módulo.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[0.88fr_1.12fr]">
          {/* Lista de términos */}
          <div className="grid max-h-[72vh] gap-2.5 overflow-y-auto pr-1">
            {filtered.map((item) => {
              const selected = activeTerm?.slug === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  data-testid={`glossary-item-${item.slug}`}
                  onClick={() => setSelectedSlug(item.slug)}
                  className={cn(
                    "w-full rounded-xl border p-4 text-left transition-all cursor-pointer",
                    selected
                      ? "border-blue-500/55 bg-blue-500/12"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-2)]",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-blue-300">{item.category}</span>
                    <Badge>{item.moduleCode}</Badge>
                  </div>
                  <h2 className="mt-1 text-sm font-bold text-[var(--text-primary)]">{item.term}</h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.shortDefinition}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Ficha detallada con los 5 bloques obligatorios */}
          {activeTerm ? (
            <article
              data-testid="glossary-detail-card"
              className="space-y-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-blue-400">
                    <BookMarked className="h-4 w-4" aria-hidden="true" />
                    <span>{activeTerm.category}</span>
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                    {activeTerm.term}
                  </h2>
                </div>
                <Badge tone="python">Módulo {activeTerm.moduleCode}</Badge>
              </div>

              {/* Bloque 1: Definición clara en una frase */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  1. Definición clara
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
                  {activeTerm.shortDefinition}
                </p>
              </div>

              {/* Bloque 2: Analogía cotidiana */}
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
                  2. Analogía cotidiana
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
                  {activeTerm.analogy}
                </p>
              </div>

              {/* Bloque 3: Dónde se rompe la analogía */}
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  3. Dónde se rompe la analogía
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeTerm.analogyLimit}
                </p>
              </div>

              {/* Bloque 4: Definición técnica + ejemplos en 3 lenguajes */}
              <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-blue-300">
                    <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    4. Definición técnica y código equivalente
                  </p>
                  <div className="flex gap-1">
                    {(
                      [
                        { id: "python", label: "Python 3.14" },
                        { id: "java", label: "Java 25" },
                        { id: "csharp", label: "C# 14" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCodeLang(tab.id)}
                        className={cn(
                          "rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer",
                          codeLang === tab.id
                            ? "bg-blue-500/20 text-blue-200 ring-1 ring-blue-500/40"
                            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]",
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeTerm.technicalDefinition}
                </p>
                <pre className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[#0b0d13] p-3.5 font-mono text-xs leading-6 text-zinc-100">
                  <code>{activeTerm.examples[codeLang]}</code>
                </pre>
              </div>

              {/* Bloque 5: Error común */}
              <div className="rounded-xl border border-rose-500/25 bg-rose-500/8 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  5. Error común
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeTerm.commonMistake}
                </p>
              </div>
            </article>
          ) : null}
        </div>
      )}
    </div>
  );
}
