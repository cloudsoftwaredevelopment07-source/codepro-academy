"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as Popover from "@radix-ui/react-popover";
import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, BookMarked, Code2, Lightbulb, ShieldAlert, X } from "lucide-react";
import type { GlossaryTerm, Language } from "@/content/schemas";
import { cn } from "@/lib/cn";

function GlossaryTermDetail({ term }: { term: GlossaryTerm }) {
  const [lang, setLang] = useState<Language>("python");

  return (
    <div className="space-y-3 text-xs">
      <div>
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-blue-400">
          <BookMarked className="h-3 w-3" aria-hidden="true" />
          {term.category} · {term.moduleCode}
        </span>
        <h4 className="mt-0.5 text-base font-bold text-[var(--text-primary)]">{term.term}</h4>
      </div>

      <p className="leading-relaxed text-[var(--text-primary)]">{term.shortDefinition}</p>

      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-3">
        <p className="flex items-center gap-1.5 font-semibold text-emerald-300">
          <Lightbulb className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Analogía cotidiana
        </p>
        <p className="mt-1 leading-relaxed text-[var(--text-primary)]">{term.analogy}</p>
      </div>

      <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-3">
        <p className="flex items-center gap-1.5 font-semibold text-amber-300">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Dónde se rompe la analogía
        </p>
        <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">{term.analogyLimit}</p>
      </div>

      <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-semibold text-blue-300">
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            Definición técnica y código
          </p>
          <div className="flex gap-1">
            {(["python", "java", "csharp"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setLang(key)}
                className={cn(
                  "rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase cursor-pointer",
                  lang === key
                    ? "bg-blue-500/20 text-blue-200 ring-1 ring-blue-500/40"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]",
                )}
              >
                {key === "python" ? "Py" : key === "java" ? "Java" : "C#"}
              </button>
            ))}
          </div>
        </div>
        <p className="leading-relaxed text-[var(--text-secondary)]">{term.technicalDefinition}</p>
        <pre className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[#0b0d13] p-2.5 font-mono text-[11px] leading-5 text-zinc-100">
          <code>{term.examples[lang]}</code>
        </pre>
      </div>

      <div className="rounded-xl border border-rose-500/25 bg-rose-500/8 p-3">
        <p className="flex items-center gap-1.5 font-semibold text-rose-300">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Error común que debes evitar
        </p>
        <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">{term.commonMistake}</p>
      </div>

      <div className="flex justify-end pt-1">
        <Link
          href={`/glosario?q=${encodeURIComponent(term.term)}`}
          className="text-[11px] font-medium text-blue-400 hover:text-blue-300"
        >
          Ver ficha completa en el glosario →
        </Link>
      </div>
    </div>
  );
}

export function GlossaryPopover({ term }: { term: GlossaryTerm }) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const triggerClasses =
    "inline-flex items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-200 underline decoration-blue-400/60 decoration-dotted underline-offset-4 transition-colors hover:bg-blue-500/20 cursor-pointer";

  return (
    <>
      <span className="hidden md:inline-block">
        <Popover.Root>
          <Popover.Trigger asChild>
            <button type="button" className={triggerClasses}>
              <span>{term.term}</span>
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              sideOffset={8}
              align="start"
              className="z-50 max-h-[80vh] w-[420px] max-w-[92vw] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-2xl shadow-black/70"
            >
              <GlossaryTermDetail term={term} />
              <Popover.Arrow className="fill-[var(--bg-surface)]" />
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </span>

      <span className="inline-block md:hidden">
        <Dialog.Root open={sheetOpen} onOpenChange={setSheetOpen}>
          <Dialog.Trigger asChild>
            <button type="button" className={triggerClasses}>
              <span>{term.term}</span>
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs" />
            <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <Dialog.Title className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                  Glosario Vivo
                </Dialog.Title>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Cerrar ficha de glosario"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>
              <GlossaryTermDetail term={term} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </span>
    </>
  );
}
