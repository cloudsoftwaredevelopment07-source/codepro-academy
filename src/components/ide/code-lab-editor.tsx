"use client";

import { autocompletion, closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { java } from "@codemirror/lang-java";
import { python } from "@codemirror/lang-python";
import {
  HighlightStyle,
  StreamLanguage,
  bracketMatching,
  defaultHighlightStyle,
  indentOnInput,
  syntaxHighlighting,
} from "@codemirror/language";
import { csharp as csharpLegacyMode } from "@codemirror/legacy-modes/mode/clike";
import { lintGutter, setDiagnostics, type Diagnostic } from "@codemirror/lint";
import { Compartment, EditorState, type Extension } from "@codemirror/state";
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { csharp as csharpReplit } from "@replit/codemirror-lang-csharp";
import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";
import type { Language } from "@/content/schemas";

export interface CodeDiagnosticItem {
  line: number;
  message: string;
  severity?: "error" | "warning" | "info";
}

export interface CodeLabEditorHandle {
  insertAtCursor: (text: string) => void;
  focus: () => void;
}

interface CodeLabEditorProps {
  value: string;
  language: Language;
  fontSize: number;
  ligatures: boolean;
  diagnostics?: CodeDiagnosticItem[];
  onChange: (nextCode: string) => void;
  readOnly?: boolean;
}

const codeProHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword], color: "#c084fc", fontWeight: "600" },
  { tag: [tags.definition(tags.variableName), tags.function(tags.variableName)], color: "#60a5fa" },
  { tag: [tags.string, tags.special(tags.string)], color: "#34d399" },
  { tag: [tags.number, tags.bool, tags.null], color: "#fbbf24" },
  { tag: [tags.typeName, tags.className], color: "#38bdf8" },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: "#71717a", fontStyle: "italic" },
  { tag: [tags.operator, tags.punctuation], color: "#a1a1aa" },
]);

function buildLanguageExtension(lang: Language): Extension {
  if (lang === "python") return python();
  if (lang === "java") return java();
  try {
    return csharpReplit();
  } catch {
    return StreamLanguage.define(csharpLegacyMode);
  }
}

function buildTypographyTheme(fontSize: number, ligatures: boolean): Extension {
  return EditorView.theme(
    {
      "&": {
        backgroundColor: "#0b0d13",
        color: "#f4f4f5",
        height: "100%",
        fontSize: `${fontSize}px`,
        borderRadius: "0",
        border: "none",
      },
      ".cm-scroller": {
        overflow: "auto",
        fontFamily: "var(--font-jetbrains), ui-monospace, SFMono-Regular, Menlo, monospace",
        fontVariantLigatures: ligatures ? "common-ligatures contextual" : "none",
        lineHeight: "1.6",
      },
      ".cm-content": {
        padding: "12px 8px",
        caretColor: "#60a5fa",
      },
      ".cm-gutters": {
        backgroundColor: "#0e1118",
        color: "#52525b",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        minWidth: "42px",
      },
      ".cm-activeLine": {
        backgroundColor: "rgba(59, 130, 246, 0.08)",
      },
      ".cm-activeLineGutter": {
        backgroundColor: "rgba(59, 130, 246, 0.14)",
        color: "#e4e4e7",
      },
      ".cm-selectionBackground, ::selection": {
        backgroundColor: "rgba(59, 130, 246, 0.30) !important",
      },
      ".cm-cursor": {
        borderLeftColor: "#60a5fa",
        borderLeftWidth: "2px",
      },
      ".cm-tooltip": {
        backgroundColor: "#161922",
        border: "1px solid rgba(255,255,255,0.14)",
        color: "#f4f4f5",
        borderRadius: "8px",
      },
    },
    { dark: true },
  );
}

export const CodeLabEditor = forwardRef<CodeLabEditorHandle, CodeLabEditorProps>(
  function CodeLabEditor(
    { value, language, fontSize, ligatures, diagnostics = [], onChange, readOnly = false },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const viewRef = useRef<EditorView | null>(null);
    const languageCompartmentRef = useRef(new Compartment());
    const themeCompartmentRef = useRef(new Compartment());
    const readOnlyCompartmentRef = useRef(new Compartment());
    const onChangeRef = useRef(onChange);

    useEffect(() => {
      onChangeRef.current = onChange;
    }, [onChange]);

    useImperativeHandle(ref, () => ({
      insertAtCursor(text: string) {
        const view = viewRef.current;
        if (!view) return;
        const { from, to } = view.state.selection.main;
        view.dispatch({
          changes: { from, to, insert: text },
          selection: { anchor: from + text.length },
        });
        view.focus();
      },
      focus() {
        viewRef.current?.focus();
      },
    }));

    // Inicializa CodeMirror 6 una única vez por montaje
    useEffect(() => {
      if (!containerRef.current) return;

      const langComp = languageCompartmentRef.current;
      const themeComp = themeCompartmentRef.current;
      const roComp = readOnlyCompartmentRef.current;

      const state = EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          autocompletion(),
          lintGutter(),
          syntaxHighlighting(codeProHighlight),
          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
          langComp.of(buildLanguageExtension(language)),
          themeComp.of(buildTypographyTheme(fontSize, ligatures)),
          roComp.of(EditorState.readOnly.of(readOnly)),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString());
            }
          }),
        ],
      });

      const view = new EditorView({
        state,
        parent: containerRef.current,
      });
      viewRef.current = view;

      return () => {
        view.destroy();
        viewRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Sincronización externa cuando cambia el archivo/lenguaje/reset
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      const currentDoc = view.state.doc.toString();
      if (currentDoc !== value) {
        view.dispatch({
          changes: { from: 0, to: currentDoc.length, insert: value },
        });
      }
    }, [value]);

    // Conmutación dinámica de lenguaje vía Compartment
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: languageCompartmentRef.current.reconfigure(buildLanguageExtension(language)),
      });
    }, [language]);

    // Conmutación dinámica de tamaño de fuente y ligaduras
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: themeCompartmentRef.current.reconfigure(
          buildTypographyTheme(fontSize, ligatures),
        ),
      });
    }, [fontSize, ligatures]);

    // Modo solo lectura dinámico
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: readOnlyCompartmentRef.current.reconfigure(EditorState.readOnly.of(readOnly)),
      });
    }, [readOnly]);

    // Inyección de diagnósticos en línea con @codemirror/lint
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      const doc = view.state.doc;
      const cmDiagnostics: Diagnostic[] = diagnostics
        .filter((d) => d.line >= 1 && d.line <= doc.lines)
        .map((d) => {
          const lineInfo = doc.line(d.line);
          return {
            from: lineInfo.from,
            to: Math.max(lineInfo.from + 1, lineInfo.to),
            severity: d.severity ?? "error",
            message: d.message,
          };
        });
      view.dispatch(setDiagnostics(view.state, cmDiagnostics));
    }, [diagnostics]);

    return (
      <div
        ref={containerRef}
        data-testid="codemirror-editor"
        data-language={language}
        data-ligatures={ligatures ? "true" : "false"}
        className="h-full min-h-[240px] w-full overflow-hidden bg-[#0b0d13]"
      />
    );
  },
);
