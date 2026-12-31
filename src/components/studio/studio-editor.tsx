"use client";

import {
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
  startCompletion,
} from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { java } from "@codemirror/lang-java";
import { python } from "@codemirror/lang-python";
import {
  HighlightStyle,
  StreamLanguage,
  bracketMatching,
  defaultHighlightStyle,
  foldGutter,
  foldKeymap,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from "@codemirror/language";
import { csharp as csharpLegacyMode } from "@codemirror/legacy-modes/mode/clike";
import { lintGutter, setDiagnostics, type Diagnostic } from "@codemirror/lint";
import {
  highlightSelectionMatches,
  openSearchPanel,
  search,
  searchKeymap,
} from "@codemirror/search";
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
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import type { Language } from "@/content/schemas";
import { buildStudioAutocompletion } from "@/lib/studio/completions";
import { detectLanguageFromPath } from "@/lib/studio/paths";
import type {
  StudioEditorSettings,
  StudioFileNode,
  StudioProblemItem,
} from "@/lib/studio/types";

export interface StudioEditorHandle {
  insertAtCursor: (text: string) => void;
  focus: () => void;
  goToLine: (lineNumber: number) => void;
  triggerCompletion: () => void;
  openSearch: () => void;
  clearCachedState: (filePath?: string) => void;
}

interface StudioEditorProps {
  workspaceId: string;
  filePath: string;
  value: string;
  workspaceLanguage: Language;
  workspaceFiles: StudioFileNode[];
  settings: StudioEditorSettings;
  problems: StudioProblemItem[];
  onChange: (nextValue: string) => void;
  onCursorChange: (pos: { line: number; col: number }) => void;
  onSaveShortcut: () => void;
  onRunShortcut: () => void;
}

interface CachedTabState {
  state: EditorState;
  scrollTop: number;
  scrollLeft: number;
}

// Estética VS Code Dark+ armonizada con CodePro Academy
const vsCodeDarkPlusHighlight = HighlightStyle.define([
  {
    tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword, tags.definitionKeyword],
    color: "#c586c0",
    fontWeight: "600",
  },
  { tag: [tags.moduleKeyword, tags.modifier], color: "#569cd6", fontWeight: "600" },
  {
    tag: [tags.function(tags.variableName), tags.function(tags.propertyName)],
    color: "#dcdcaa",
  },
  { tag: [tags.variableName], color: "#9cdcfe" },
  { tag: [tags.definition(tags.variableName), tags.propertyName], color: "#9cdcfe" },
  { tag: [tags.typeName, tags.className, tags.namespace], color: "#4ec9b0" },
  { tag: [tags.string, tags.special(tags.string)], color: "#ce9178" },
  { tag: [tags.number, tags.integer, tags.float], color: "#b5cea8" },
  { tag: [tags.bool, tags.null, tags.atom], color: "#569cd6" },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: "#6a9955", fontStyle: "italic" },
  { tag: [tags.operator, tags.punctuation, tags.bracket], color: "#d4d4d4" },
]);

function buildLanguageForFile(filePath: string, fallback: Language): Extension {
  const detected = detectLanguageFromPath(filePath, fallback);
  if (detected === "python") return python();
  if (detected === "java") return java();
  if (detected === "csharp") {
    try {
      return csharpReplit();
    } catch {
      return StreamLanguage.define(csharpLegacyMode);
    }
  }
  // JSON / Markdown / Text mantienen resaltado limpio sin bloquear edición
  if (detected === "json") return python();
  return [];
}

function buildVsCodeTheme(settings: StudioEditorSettings): Extension {
  return EditorView.theme(
    {
      "&": {
        backgroundColor: "#11131a",
        color: "#e4e4e7",
        height: "100%",
        fontSize: `${settings.fontSize}px`,
      },
      ".cm-scroller": {
        overflow: "auto",
        fontFamily: "var(--font-jetbrains), ui-monospace, SFMono-Regular, Menlo, monospace",
        fontVariantLigatures: settings.ligatures ? "common-ligatures contextual" : "none",
        lineHeight: "1.6",
      },
      ".cm-content": {
        padding: "10px 6px",
        caretColor: "#60a5fa",
      },
      ".cm-gutters": {
        backgroundColor: "#0e1017",
        color: "#6b7280",
        borderRight: "1px solid rgba(255,255,255,0.07)",
        minWidth: "46px",
      },
      ".cm-foldGutter .cm-gutterElement": {
        padding: "0 4px",
        color: "#71717a",
      },
      ".cm-activeLine": {
        backgroundColor: "rgba(59, 130, 246, 0.09)",
      },
      ".cm-activeLineGutter": {
        backgroundColor: "rgba(59, 130, 246, 0.16)",
        color: "#f4f4f5",
      },
      ".cm-selectionBackground, ::selection": {
        backgroundColor: "rgba(38, 79, 120, 0.72) !important",
      },
      ".cm-selectionMatch": {
        backgroundColor: "rgba(59, 130, 246, 0.22)",
        borderRadius: "2px",
      },
      ".cm-matchingBracket": {
        backgroundColor: "rgba(56, 189, 248, 0.22)",
        outline: "1px solid rgba(56, 189, 248, 0.55)",
      },
      ".cm-cursor": {
        borderLeftColor: "#60a5fa",
        borderLeftWidth: "2px",
      },
      ".cm-tooltip": {
        backgroundColor: "#181b26",
        border: "1px solid rgba(255,255,255,0.14)",
        color: "#f4f4f5",
        borderRadius: "8px",
        boxShadow: "0 12px 28px rgba(0,0,0,0.45)",
      },
      ".cm-tooltip-autocomplete > ul": {
        fontFamily: "var(--font-jetbrains), ui-monospace, monospace",
        fontSize: "12px",
      },
      ".cm-tooltip-autocomplete ul li[aria-selected]": {
        backgroundColor: "#2563eb",
        color: "#ffffff",
      },
      ".cm-panels": {
        backgroundColor: "#161922",
        color: "#e4e4e7",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      },
      ".cm-search input, .cm-search button": {
        backgroundColor: "#0e1017",
        color: "#f4f4f5",
        border: "1px solid rgba(255,255,255,0.14)",
        borderRadius: "6px",
        fontSize: "12px",
      },
    },
    { dark: true },
  );
}

export const StudioEditor = forwardRef<StudioEditorHandle, StudioEditorProps>(
  function StudioEditor(
    {
      workspaceId,
      filePath,
      value,
      workspaceLanguage,
      workspaceFiles,
      settings,
      problems,
      onChange,
      onCursorChange,
      onSaveShortcut,
      onRunShortcut,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const viewRef = useRef<EditorView | null>(null);
    const tabCacheRef = useRef<Map<string, CachedTabState>>(new Map());
    const activeKeyRef = useRef<string>(`${workspaceId}::${filePath}`);

    const themeCompRef = useRef(new Compartment());
    const wrapCompRef = useRef(new Compartment());
    const indentCompRef = useRef(new Compartment());
    const filesRef = useRef<StudioFileNode[]>(workspaceFiles);

    const onChangeRef = useRef(onChange);
    const onCursorRef = useRef(onCursorChange);
    const onSaveRef = useRef(onSaveShortcut);
    const onRunRef = useRef(onRunShortcut);

    useEffect(() => {
      filesRef.current = workspaceFiles;
    }, [workspaceFiles]);

    useEffect(() => {
      onChangeRef.current = onChange;
      onCursorRef.current = onCursorChange;
      onSaveRef.current = onSaveShortcut;
      onRunRef.current = onRunShortcut;
    }, [onChange, onCursorChange, onSaveShortcut, onRunShortcut]);

    function createTabState(targetPath: string, docText: string, lang: Language): EditorState {
      const detected = detectLanguageFromPath(targetPath, lang);
      const completionLang: Language =
        detected === "python" || detected === "java" || detected === "csharp" ? detected : lang;

      return EditorState.create({
        doc: docText,
        extensions: [
          lineNumbers(),
          foldGutter(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          search({ top: true }),
          highlightSelectionMatches(),
          lintGutter(),
          buildStudioAutocompletion(completionLang, () => filesRef.current),
          syntaxHighlighting(vsCodeDarkPlusHighlight),
          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          buildLanguageForFile(targetPath, lang),
          themeCompRef.current.of(buildVsCodeTheme(settings)),
          wrapCompRef.current.of(settings.wordWrap ? EditorView.lineWrapping : []),
          indentCompRef.current.of([
            EditorState.tabSize.of(settings.tabSize),
            indentUnit.of(" ".repeat(settings.tabSize)),
          ]),
          keymap.of([
            {
              key: "Mod-s",
              preventDefault: true,
              run: () => {
                onSaveRef.current();
                return true;
              },
            },
            {
              key: "Mod-Enter",
              preventDefault: true,
              run: () => {
                onRunRef.current();
                return true;
              },
            },
            ...completionKeymap,
            ...searchKeymap,
            ...foldKeymap,
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString());
            }
            if (update.selectionSet || update.docChanged) {
              const head = update.state.selection.main.head;
              const lineObj = update.state.doc.lineAt(head);
              onCursorRef.current({
                line: lineObj.number,
                col: head - lineObj.from + 1,
              });
            }
          }),
        ],
      });
    }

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
      goToLine(lineNumber: number) {
        const view = viewRef.current;
        if (!view) return;
        const safeLine = Math.max(1, Math.min(view.state.doc.lines, lineNumber));
        const info = view.state.doc.line(safeLine);
        view.dispatch({
          selection: { anchor: info.from },
          effects: EditorView.scrollIntoView(info.from, { y: "center" }),
        });
        view.focus();
      },
      triggerCompletion() {
        const view = viewRef.current;
        if (!view) return;
        view.focus();
        startCompletion(view);
      },
      openSearch() {
        const view = viewRef.current;
        if (!view) return;
        view.focus();
        openSearchPanel(view);
      },
      clearCachedState(targetPath?: string) {
        if (!targetPath) {
          tabCacheRef.current.clear();
          return;
        }
        tabCacheRef.current.delete(`${workspaceId}::${targetPath}`);
      },
    }));

    // Montaje inicial de la instancia única de EditorView
    useEffect(() => {
      if (!containerRef.current) return;
      const initialKey = `${workspaceId}::${filePath}`;
      activeKeyRef.current = initialKey;
      const initialState = createTabState(filePath, value, workspaceLanguage);

      const view = new EditorView({
        state: initialState,
        parent: containerRef.current,
      });
      viewRef.current = view;

      const head = initialState.selection.main.head;
      const lineObj = initialState.doc.lineAt(head);
      onCursorRef.current({ line: lineObj.number, col: head - lineObj.from + 1 });

      return () => {
        view.destroy();
        viewRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Cambio de pestaña/archivo preservando EditorState independiente (undo/redo, cursor y scroll)
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;

      const nextKey = `${workspaceId}::${filePath}`;
      const prevKey = activeKeyRef.current;

      if (prevKey !== nextKey) {
        tabCacheRef.current.set(prevKey, {
          state: view.state,
          scrollTop: view.scrollDOM.scrollTop,
          scrollLeft: view.scrollDOM.scrollLeft,
        });

        const cached = tabCacheRef.current.get(nextKey);
        let nextState: EditorState;
        if (cached && cached.state.doc.toString() === value) {
          nextState = cached.state;
        } else {
          nextState = createTabState(filePath, value, workspaceLanguage);
        }

        view.setState(nextState);
        activeKeyRef.current = nextKey;

        // Reaplicar ajustes vigentes sobre la pestaña restaurada
        view.dispatch({
          effects: [
            themeCompRef.current.reconfigure(buildVsCodeTheme(settings)),
            wrapCompRef.current.reconfigure(settings.wordWrap ? EditorView.lineWrapping : []),
            indentCompRef.current.reconfigure([
              EditorState.tabSize.of(settings.tabSize),
              indentUnit.of(" ".repeat(settings.tabSize)),
            ]),
          ],
        });

        if (cached) {
          requestAnimationFrame(() => {
            view.scrollDOM.scrollTop = cached.scrollTop;
            view.scrollDOM.scrollLeft = cached.scrollLeft;
          });
        }

        const head = view.state.selection.main.head;
        const lineObj = view.state.doc.lineAt(head);
        onCursorRef.current({ line: lineObj.number, col: head - lineObj.from + 1 });
      } else {
        const currentDoc = view.state.doc.toString();
        if (currentDoc !== value) {
          view.dispatch({
            changes: { from: 0, to: currentDoc.length, insert: value },
          });
        }
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [workspaceId, filePath, value, workspaceLanguage]);

    // Actualización reactiva de ajustes tipográficos y formato
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: [
          themeCompRef.current.reconfigure(buildVsCodeTheme(settings)),
          wrapCompRef.current.reconfigure(settings.wordWrap ? EditorView.lineWrapping : []),
          indentCompRef.current.reconfigure([
            EditorState.tabSize.of(settings.tabSize),
            indentUnit.of(" ".repeat(settings.tabSize)),
          ]),
        ],
      });
    }, [settings]);

    // Diagnósticos en línea vía @codemirror/lint para el archivo activo
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      const doc = view.state.doc;
      const relevant = problems.filter((p) => p.filePath === filePath);
      const cmDiags: Diagnostic[] = relevant
        .filter((p) => p.line >= 1 && p.line <= doc.lines)
        .map((p) => {
          const lineInfo = doc.line(p.line);
          return {
            from: lineInfo.from,
            to: Math.max(lineInfo.from + 1, lineInfo.to),
            severity: p.severity,
            message: `${p.title}: ${p.message}`,
          };
        });
      view.dispatch(setDiagnostics(view.state, cmDiags));
    }, [problems, filePath]);

    const detected = detectLanguageFromPath(filePath, workspaceLanguage);

    return (
      <div
        ref={containerRef}
        data-testid="studio-codemirror-editor"
        data-file-path={filePath}
        data-language={detected}
        data-ligatures={settings.ligatures ? "true" : "false"}
        className="h-full min-h-[220px] w-full overflow-hidden bg-[#11131a]"
      />
    );
  },
);
