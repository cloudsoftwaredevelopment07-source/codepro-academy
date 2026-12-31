"use client";

import { useEffect, useRef } from "react";
import { autocompletion } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { StreamLanguage } from "@codemirror/language";
import { lintGutter, linter, type Diagnostic } from "@codemirror/lint";
import { Compartment, EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers } from "@codemirror/view";
import { csharp } from "@replit/codemirror-lang-csharp";
import { clike } from "@codemirror/legacy-modes/mode/clike";

export type LabLanguage = "python" | "java" | "csharp";

function languageExtension(language: LabLanguage) {
  if (language === "python") return python();
  if (language === "java") return java();
  try {
    return csharp();
  } catch {
    return StreamLanguage.define(clike({ name: "csharp" }));
  }
}

export function CodeLabEditor({
  value,
  language,
  diagnostics,
  ligatures,
  fontSize,
  onChange,
}: {
  value: string;
  language: LabLanguage;
  diagnostics: Diagnostic[];
  ligatures: boolean;
  fontSize: number;
  onChange: (value: string) => void;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const languageCompartment = useRef(new Compartment());
  const lintCompartment = useRef(new Compartment());

  useEffect(() => {
    if (!hostRef.current) return;

    const view = new EditorView({
      parent: hostRef.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          history(),
          autocompletion(),
          lintGutter(),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          languageCompartment.current.of(languageExtension(language)),
          lintCompartment.current.of(
            linter(() => diagnostics),
          ),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChange(update.state.doc.toString());
            }
          }),
          EditorView.theme({
            "&": {
              fontSize: `${fontSize}px`,
              fontVariantLigatures: ligatures ? "common-ligatures" : "none",
            },
            ".cm-content": { minHeight: "220px" },
          }),
        ],
      }),
    });

    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Recreate when language or display prefs change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, ligatures, fontSize]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    if (view.state.doc.toString() !== value) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: value },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: lintCompartment.current.reconfigure(linter(() => diagnostics)),
    });
  }, [diagnostics]);

  return (
    <div
      ref={hostRef}
      data-testid="code-lab-editor"
      className="overflow-hidden rounded-2xl border border-slate-300 bg-white"
    />
  );
}
