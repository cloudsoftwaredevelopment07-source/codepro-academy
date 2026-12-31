"use client";

import { useEffect, useId, useState } from "react";
import type { GlossaryTerm } from "@/content/schema";

export function GlossaryPopover({ term }: { term: GlossaryTerm }) {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const titleId = useId();

  useEffect(() => {
    const update = () => setIsMobile(window.innerWidth < 768);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <span className="relative inline">
      <button
        type="button"
        className="min-h-11 underline decoration-teal-700 decoration-2 underline-offset-2"
        aria-expanded={open}
        aria-controls={titleId}
        onClick={() => setOpen((value) => !value)}
      >
        {term.term}
      </button>
      {open ? (
        <span
          id={titleId}
          role="dialog"
          aria-label={`Glosario: ${term.term}`}
          data-testid="glossary-popover"
          className={
            isMobile
              ? "fixed inset-x-0 bottom-0 z-50 max-h-[80vh] w-full max-w-[100vw] overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-4 shadow-xl"
              : "absolute left-0 z-50 mt-2 block w-[min(22rem,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
          }
        >
          <span className="block text-base font-semibold">{term.term}</span>
          <span className="mt-2 block text-sm text-slate-700">{term.simpleDefinition}</span>
          <span className="mt-2 block text-sm text-slate-600">{term.everydayAnalogy}</span>
          <span className="mt-2 block text-sm text-slate-600">{term.analogyLimit}</span>
          <button
            type="button"
            className="mt-3 min-h-11 rounded-xl bg-slate-100 px-3 text-sm"
            onClick={() => setOpen(false)}
          >
            Cerrar
          </button>
        </span>
      ) : null}
    </span>
  );
}
