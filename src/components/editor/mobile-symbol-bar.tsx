"use client";

import { redo, undo } from "@codemirror/commands";
import type { EditorView } from "@codemirror/view";
import type { LabLanguage } from "@/components/editor/code-lab-editor";

const COMMON = ["{", "}", "(", ")", "[", "]", ";", ":", "=", '"', "'"];

export function keysForLanguage(language: LabLanguage): string[] {
  if (language === "python") return [...COMMON, "->", "Tab", "Indentar", "Deshacer", "Rehacer"];
  return [...COMMON, "Tab", "Indentar", "Deshacer", "Rehacer"];
}

export function MobileSymbolBar({
  language,
  inset,
  onInsert,
  view,
}: {
  language: LabLanguage;
  inset: number;
  onInsert: (text: string) => void;
  view?: EditorView | null;
}) {
  const keys = keysForLanguage(language);

  return (
    <div
      data-testid="mobile-symbol-bar"
      className="fixed inset-x-0 z-50 border-t border-slate-200 bg-white/95 px-2 py-2 md:hidden"
      style={{ bottom: inset }}
    >
      <div className="flex gap-2 overflow-x-auto pb-1">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            className="min-h-11 min-w-11 shrink-0 rounded-xl bg-slate-100 px-3 text-sm font-semibold"
            onClick={() => {
              if (key === "Deshacer" && view) {
                undo(view);
                return;
              }
              if (key === "Rehacer" && view) {
                redo(view);
                return;
              }
              if (key === "Tab" || key === "Indentar") {
                onInsert("    ");
                return;
              }
              onInsert(key);
            }}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  );
}
