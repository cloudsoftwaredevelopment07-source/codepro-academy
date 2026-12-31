"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  BookOpen,
  Check,
  Code2,
  Copy,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Send,
  Terminal,
  Type,
} from "lucide-react";
import {
  CodeLabEditor,
  type CodeDiagnosticItem,
  type CodeLabEditorHandle,
} from "@/components/ide/code-lab-editor";
import { MobileSymbolBar } from "@/components/ide/mobile-symbol-bar";
import { Button } from "@/components/ui/button";
import type { Language, Lesson } from "@/content/schemas";
import { cn } from "@/lib/cn";
import { clearDraftSilent, loadDraftSilent, saveDraftSilent } from "@/lib/storage/drafts-db";

export type SyncState = "synced" | "saving" | "offline";

export interface ConsoleViewModel {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  durationMs: number | null;
  running: boolean;
  grading: boolean;
  statusMessage?: string;
  customPanel?: ReactNode;
}

interface CodeWorkspaceProps {
  lesson: Lesson;
  theoryPanel: ReactNode;
  isAuthenticated: boolean;
  predictionUnlocked: boolean;
  diagnostics?: CodeDiagnosticItem[];
  consoleModel?: ConsoleViewModel;
  onRunCode?: (payload: { language: Language; code: string; stdin: string }) => void;
  onSubmitCode?: (payload: { language: Language; code: string; stdin: string }) => void;
  onRequirePrediction?: () => void;
}

const LANG_OPTIONS: { id: Language; label: string; badge: string }[] = [
  { id: "python", label: "Python 3.14", badge: "text-blue-300 border-blue-500/40 bg-blue-500/15" },
  { id: "java", label: "Java 25", badge: "text-orange-300 border-orange-500/40 bg-orange-500/15" },
  { id: "csharp", label: "C# 14", badge: "text-purple-300 border-purple-500/40 bg-purple-500/15" },
];

export function CodeWorkspace({
  lesson,
  theoryPanel,
  isAuthenticated,
  predictionUnlocked,
  diagnostics = [],
  consoleModel,
  onRunCode,
  onSubmitCode,
  onRequirePrediction,
}: CodeWorkspaceProps) {
  const [language, setLanguage] = useState<Language>(lesson.exercise.language);
  const [codeByLang, setCodeByLang] = useState<Record<Language, string>>({
    python: lesson.exercise.starterCode.python,
    java: lesson.exercise.starterCode.java,
    csharp: lesson.exercise.starterCode.csharp,
  });
  const [stdin, setStdin] = useState(lesson.exercise.defaultStdin ?? "");
  const [fontSize, setFontSize] = useState(15);
  const [ligatures, setLigatures] = useState(false);
  const [copied, setCopied] = useState(false);
  const [syncState, setSyncState] = useState<SyncState>("synced");
  const [mobileTab, setMobileTab] = useState<"theory" | "code" | "console">("theory");
  const [leftPct, setLeftPct] = useState(44);
  const [editorPct, setEditorPct] = useState(64);
  const [localConsoleHint, setLocalConsoleHint] = useState<string>(
    "Presiona Ejecutar para correr tu código o Evaluar para comprobar los casos de prueba.",
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const rightPaneRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<CodeLabEditorHandle | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentCode = codeByLang[language];

  // Restaura borrador silencioso desde IndexedDB al cambiar lección o lenguaje
  useEffect(() => {
    let cancelled = false;
    void loadDraftSilent(lesson.slug, language).then((saved) => {
      if (!cancelled && saved !== null) {
        setCodeByLang((prev) => ({ ...prev, [language]: saved }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [lesson.slug, language]);

  // Limpia timers pendientes al desmontar
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const scheduleSilentSync = useCallback(
    (nextLang: Language, nextCode: string) => {
      setSyncState("saving");
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

      debounceTimerRef.current = setTimeout(() => {
        void (async () => {
          try {
            await saveDraftSilent(lesson.slug, nextLang, nextCode);
            if (isAuthenticated) {
              const res = await fetch("/api/progress", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  lessonSlug: lesson.slug,
                  moduleSlug: lesson.moduleSlug,
                  draftCode: { [nextLang]: nextCode },
                }),
              });
              setSyncState(res.ok ? "synced" : "offline");
            } else {
              setSyncState("synced");
            }
          } catch {
            setSyncState("offline");
          }
        })();
      }, 800);
    },
    [isAuthenticated, lesson.moduleSlug, lesson.slug],
  );

  function handleCodeChange(nextCode: string) {
    setCodeByLang((prev) => ({ ...prev, [language]: nextCode }));
    scheduleSilentSync(language, nextCode);
  }

  async function handleResetStarter() {
    const starter = lesson.exercise.starterCode[language];
    setCodeByLang((prev) => ({ ...prev, [language]: starter }));
    await clearDraftSilent(lesson.slug, language);
    setSyncState("synced");
  }

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  function handleStartHorizontalDrag(event: ReactPointerEvent<HTMLDivElement>) {
    event.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    function onMove(moveEvent: PointerEvent) {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const pct = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      setLeftPct(Math.max(30, Math.min(62, Math.round(pct))));
    }

    function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function handleStartVerticalDrag(event: ReactPointerEvent<HTMLDivElement>) {
    event.preventDefault();
    const rightPane = rightPaneRef.current;
    if (!rightPane) return;

    function onMove(moveEvent: PointerEvent) {
      if (!rightPane) return;
      const rect = rightPane.getBoundingClientRect();
      const pct = ((moveEvent.clientY - rect.top) / rect.height) * 100;
      setEditorPct(Math.max(36, Math.min(78, Math.round(pct))));
    }

    function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function triggerRun() {
    if (!predictionUnlocked && onRequirePrediction) {
      onRequirePrediction();
      setLocalConsoleHint(
        "Primero registra tu predicción en el paso 1 (PRIMM Predict) para desbloquear Ejecutar.",
      );
      return;
    }
    if (onRunCode) {
      onRunCode({ language, code: currentCode, stdin });
    } else {
      setLocalConsoleHint(`Código listo en ${language.toUpperCase()} (${currentCode.length} caracteres).`);
    }
    setMobileTab("console");
  }

  function triggerSubmit() {
    if (!predictionUnlocked && onRequirePrediction) {
      onRequirePrediction();
      setLocalConsoleHint(
        "Registra tu predicción en PRIMM Predict antes de enviar tu solución al calificador.",
      );
      return;
    }
    if (onSubmitCode) {
      onSubmitCode({ language, code: currentCode, stdin });
    }
    setMobileTab("console");
  }

  const syncLabel =
    syncState === "saving"
      ? "Guardando..."
      : syncState === "offline"
        ? "● Sincronización pendiente"
        : "● Sincronizado";

  const editorToolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
      {/* Selector dinámico de lenguaje */}
      <div className="flex items-center gap-1" role="tablist" aria-label="Lenguaje del editor">
        {LANG_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="tab"
            data-testid={`editor-lang-${opt.id}`}
            aria-selected={language === opt.id}
            onClick={() => setLanguage(opt.id)}
            className={cn(
              "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
              language === opt.id
                ? opt.badge
                : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Controles del editor + badge pasivo de sincronización */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          data-testid="sync-status-indicator"
          className={cn(
            "mr-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
            syncState === "saving"
              ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
              : syncState === "offline"
                ? "border-zinc-500/30 bg-zinc-500/10 text-zinc-300"
                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
          )}
        >
          {syncLabel}
        </span>

        <div className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)]">
          <button
            type="button"
            aria-label="Reducir tamaño de fuente"
            onClick={() => setFontSize((s) => Math.max(12, s - 1))}
            className="inline-flex h-7 w-7 items-center justify-center text-[var(--text-secondary)] hover:text-white cursor-pointer"
          >
            <Minus className="h-3 w-3" aria-hidden="true" />
          </button>
          <span className="px-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
            {fontSize}
          </span>
          <button
            type="button"
            aria-label="Aumentar tamaño de fuente"
            onClick={() => setFontSize((s) => Math.min(22, s + 1))}
            className="inline-flex h-7 w-7 items-center justify-center text-[var(--text-secondary)] hover:text-white cursor-pointer"
          >
            <Plus className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          title="Alternar ligaduras tipográficas"
          aria-pressed={ligatures}
          onClick={() => setLigatures((prev) => !prev)}
          className={cn(
            "inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium cursor-pointer",
            ligatures
              ? "border-blue-500/40 bg-blue-500/15 text-blue-200"
              : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-primary)]",
          )}
        >
          <Type className="h-3 w-3" aria-hidden="true" />
          <span>Lig</span>
        </button>

        <button
          type="button"
          onClick={handleCopyCode}
          title="Copiar código"
          aria-label="Copiar código"
          className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 text-[11px] text-[var(--text-secondary)] hover:text-white cursor-pointer"
        >
          {copied ? (
            <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="h-3 w-3" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{copied ? "Copiado" : "Copiar"}</span>
        </button>

        <button
          type="button"
          onClick={handleResetStarter}
          title="Restablecer código inicial"
          aria-label="Restablecer código inicial"
          className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 text-[11px] text-[var(--text-secondary)] hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span className="hidden xl:inline">Restablecer</span>
        </button>
      </div>
    </div>
  );

  const consoleArea = (
    <div className="flex h-full flex-col bg-[#090b10]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
          <Terminal className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          <span>Consola y Pruebas</span>
          {consoleModel?.durationMs !== null && consoleModel?.durationMs !== undefined ? (
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {consoleModel.durationMs} ms
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={consoleModel?.running || consoleModel?.grading}
            onClick={triggerRun}
            data-testid="run-code-btn"
            className="h-8 px-3"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{consoleModel?.running ? "Ejecutando..." : "Ejecutar"}</span>
          </Button>
          {onSubmitCode ? (
            <Button
              type="button"
              size="sm"
              variant="primary"
              disabled={consoleModel?.running || consoleModel?.grading}
              onClick={triggerSubmit}
              data-testid="submit-code-btn"
              className="h-8 px-3"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{consoleModel?.grading ? "Evaluando..." : "Evaluar"}</span>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
        {/* Entrada estándar precargable para input() sin COOP/COEP */}
        <div className="space-y-1">
          <label
            htmlFor={`stdin-${lesson.slug}`}
            className="block font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]"
          >
            Entrada estándar (stdin — una línea por cada input())
          </label>
          <textarea
            id={`stdin-${lesson.slug}`}
            rows={2}
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            placeholder="Opcional: escribe valores de entrada antes de ejecutar..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* Salida estándar / errores */}
        {consoleModel?.stdout ? (
          <div className="space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
              stdout
            </p>
            <pre
              data-testid="console-stdout"
              className="overflow-x-auto rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2.5 font-mono text-xs leading-5 text-emerald-100"
            >
              {consoleModel.stdout}
            </pre>
          </div>
        ) : null}

        {consoleModel?.stderr ? (
          <div className="space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-wider text-rose-400">stderr</p>
            <pre
              data-testid="console-stderr"
              className="overflow-x-auto rounded-lg border border-rose-500/25 bg-rose-500/10 p-2.5 font-mono text-xs leading-5 text-rose-200"
            >
              {consoleModel.stderr}
            </pre>
          </div>
        ) : null}

        {consoleModel?.customPanel}

        {!consoleModel?.stdout && !consoleModel?.stderr && !consoleModel?.customPanel ? (
          <p className="text-xs text-[var(--text-muted)]">
            {consoleModel?.statusMessage ?? localConsoleHint}
          </p>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="flex flex-1 flex-col">
      {/* Pestañas en móvil / tablet (< lg) */}
      <div
        role="tablist"
        aria-label="Vistas del laboratorio"
        className="grid grid-cols-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:hidden"
      >
        {[
          { id: "theory" as const, label: "Teoría", icon: BookOpen },
          { id: "code" as const, label: "Código", icon: Code2 },
          { id: "console" as const, label: "Consola", icon: Terminal },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mobileTab === tab.id}
              onClick={() => setMobileTab(tab.id)}
              className={cn(
                "flex items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-semibold cursor-pointer",
                mobileTab === tab.id
                  ? "border-blue-500 text-blue-300"
                  : "border-transparent text-[var(--text-muted)]",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Layout móvil / tablet */}
      <div className="min-w-0 max-w-full flex-1 overflow-x-hidden lg:hidden">
        {mobileTab === "theory" ? (
          <div className="min-w-0 p-4">{theoryPanel}</div>
        ) : mobileTab === "code" ? (
          <div className="flex flex-col">
            {editorToolbar}
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">{lesson.exercise.title}:</strong>{" "}
              {lesson.exercise.instructions}
            </div>
            <div className="h-[52vh]">
              <CodeLabEditor
                ref={editorRef}
                value={currentCode}
                language={language}
                fontSize={fontSize}
                ligatures={ligatures}
                diagnostics={diagnostics}
                onChange={handleCodeChange}
              />
            </div>
            <MobileSymbolBar onInsert={(symbol) => editorRef.current?.insertAtCursor(symbol)} />
          </div>
        ) : (
          <div className="min-h-[55vh]">{consoleArea}</div>
        )}
      </div>

      {/* Layout dividido ergonómico para laptop (>= lg) con divisores arrastrables */}
      <div
        ref={containerRef}
        className="hidden h-[calc(100vh-7.25rem)] min-h-[560px] w-full lg:flex"
      >
        {/* Panel izquierdo: Teoría + Onda Semántica + PRIMM + Parsons */}
        <div
          style={{ width: `${leftPct}%` }}
          className="h-full min-w-0 overflow-y-auto px-5 py-5"
        >
          {theoryPanel}
        </div>

        {/* Divisor horizontal arrastrable */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Redimensionar panel de teoría y editor"
          onPointerDown={handleStartHorizontalDrag}
          className="group relative w-1.5 shrink-0 cursor-col-resize bg-[var(--border-subtle)] transition-colors hover:bg-blue-500/60"
        >
          <span className="absolute top-1/2 left-1/2 h-10 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-500/50 group-hover:bg-blue-300" />
        </div>

        {/* Panel derecho: Editor CodeMirror 6 (arriba) + Divisor vertical + Consola (abajo) */}
        <div
          ref={rightPaneRef}
          style={{ width: `${100 - leftPct}%` }}
          className="flex h-full min-w-0 flex-col overflow-hidden"
        >
          <div style={{ height: `${editorPct}%` }} className="flex min-h-0 flex-col">
            {editorToolbar}
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">{lesson.exercise.title}:</strong>{" "}
              {lesson.exercise.instructions}
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">
              <CodeLabEditor
                ref={editorRef}
                value={currentCode}
                language={language}
                fontSize={fontSize}
                ligatures={ligatures}
                diagnostics={diagnostics}
                onChange={handleCodeChange}
              />
            </div>
          </div>

          {/* Divisor vertical arrastrable */}
          <div
            role="separator"
            aria-orientation="horizontal"
            aria-label="Redimensionar editor y consola"
            onPointerDown={handleStartVerticalDrag}
            className="group relative h-1.5 shrink-0 cursor-row-resize bg-[var(--border-subtle)] transition-colors hover:bg-blue-500/60"
          >
            <span className="absolute top-1/2 left-1/2 h-1 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-500/50 group-hover:bg-blue-300" />
          </div>

          <div style={{ height: `${100 - editorPct}%` }} className="min-h-0 overflow-hidden">
            {consoleArea}
          </div>
        </div>
      </div>
    </div>
  );
}
