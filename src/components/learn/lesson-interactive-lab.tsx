"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  Lightbulb,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import type { CodeDiagnosticItem } from "@/components/ide/code-lab-editor";
import { LessonViewer } from "@/components/learn/lesson-viewer";
import type { CurriculumModule, GlossaryTerm, Language, Lesson } from "@/content/schemas";
import { translateError, type PedagogicalErrorCard } from "@/lib/errors/translator";
import { PyodideWorkerRunner } from "@/lib/execution/pyodide-worker-runner";
import type { GradeOutcome } from "@/lib/grading/grader";

interface LessonInteractiveLabProps {
  curriculumModule: CurriculumModule;
  sectionTitle: string;
  lesson: Lesson;
  glossaryTerms: GlossaryTerm[];
  index: number;
  total: number;
  previous: Lesson | null;
  next: Lesson | null;
  initialCompleted: boolean;
  isAuthenticated: boolean;
}

export function LessonInteractiveLab(props: LessonInteractiveLabProps) {
  const runnerRef = useRef<PyodideWorkerRunner | null>(null);
  const [running, setRunning] = useState(false);
  const [grading, setGrading] = useState(false);
  const [stdout, setStdout] = useState("");
  const [stderr, setStderr] = useState("");
  const [exitCode, setExitCode] = useState<number | null>(null);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [errorCard, setErrorCard] = useState<PedagogicalErrorCard | null>(null);
  const [diagnostics, setDiagnostics] = useState<CodeDiagnosticItem[]>([]);
  const [gradeOutcome, setGradeOutcome] = useState<GradeOutcome | null>(null);

  useEffect(() => {
    return () => {
      runnerRef.current?.terminate();
      runnerRef.current = null;
    };
  }, []);

  function applyPedagogicalDiagnostics(
    rawErr: string,
    lang: Language,
    precomputed?: PedagogicalErrorCard | null,
  ) {
    const card = precomputed ?? translateError(rawErr, lang);
    setErrorCard(card);
    if (card && card.line !== null) {
      setDiagnostics([
        {
          line: card.line,
          message: `${card.title}: ${card.whatHappened}`,
          severity: "error",
        },
      ]);
    } else {
      setDiagnostics([]);
    }
  }

  async function handleRunCode({
    language,
    code,
    stdin,
  }: {
    language: Language;
    code: string;
    stdin: string;
  }) {
    setRunning(true);
    setGradeOutcome(null);
    setErrorCard(null);
    setDiagnostics([]);
    setStdout("");
    setStderr("");

    try {
      if (language === "python") {
        if (!runnerRef.current) {
          runnerRef.current = new PyodideWorkerRunner();
        }
        const res = await runnerRef.current.execute({
          language: "python",
          code,
          stdin,
          timeoutMs: 10_000,
        });
        setStdout(res.stdout);
        setStderr(res.stderr);
        setExitCode(res.exitCode);
        setDurationMs(res.durationMs);
        if (res.stderr) {
          applyPedagogicalDiagnostics(res.stderr, "python");
        }
      } else {
        const response = await fetch("/api/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language, code, stdin }),
        });
        const data = (await response.json()) as {
          stdout?: string;
          stderr?: string;
          error?: string;
          exitCode?: number;
          durationMs?: number;
          pedagogicalError?: PedagogicalErrorCard | null;
        };

        if (!response.ok) {
          const msg = data.error ?? `Error HTTP ${response.status} al ejecutar código remoto.`;
          setStderr(msg);
          setExitCode(response.status);
          setDurationMs(null);
          return;
        }

        setStdout(data.stdout ?? "");
        setStderr(data.stderr ?? "");
        setExitCode(data.exitCode ?? 0);
        setDurationMs(data.durationMs ?? null);
        if (data.stderr) {
          applyPedagogicalDiagnostics(data.stderr, language, data.pedagogicalError);
        }
      }
    } catch (err) {
      setStderr(err instanceof Error ? err.message : "Error inesperado al ejecutar.");
      setExitCode(1);
    } finally {
      setRunning(false);
    }
  }

  async function handleSubmitCode({
    language,
    code,
    stdin,
  }: {
    language: Language;
    code: string;
    stdin: string;
  }) {
    setGrading(true);
    setErrorCard(null);
    setDiagnostics([]);

    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonSlug: props.lesson.slug,
          exerciseSlug: props.lesson.exercise.slug,
          language,
          code,
          stdin,
          predictionCompleted: true,
        }),
      });

      const data = (await response.json()) as GradeOutcome & {
        error?: string;
        pedagogicalError?: PedagogicalErrorCard | null;
      };

      if (!response.ok) {
        setStderr(data.error ?? "No pudimos evaluar tu envío en este momento.");
        setGradeOutcome(null);
        return;
      }

      setGradeOutcome(data);
      setStdout(data.stdout ?? "");
      setStderr(data.stderr ?? "");
      setDurationMs(data.durationMs ?? null);
      if (data.stderr) {
        applyPedagogicalDiagnostics(data.stderr, language, data.pedagogicalError);
      }
    } catch (err) {
      setStderr(err instanceof Error ? err.message : "Error de red al evaluar.");
    } finally {
      setGrading(false);
    }
  }

  const customPanel = (
    <div className="space-y-3">
      {/* Tarjeta pedagógica determinista de error */}
      {errorCard ? (
        <div
          data-testid="pedagogical-error-card"
          className="space-y-2.5 rounded-xl border border-amber-500/40 bg-amber-500/8 p-3.5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 font-bold text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorCard.title}</span>
            </p>
            {errorCard.line ? (
              <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] text-amber-200">
                Línea {errorCard.line}
              </span>
            ) : null}
          </div>
          <p className="leading-relaxed text-[var(--text-primary)]">{errorCard.whatHappened}</p>
          <p className="flex items-start gap-1.5 text-[var(--text-secondary)]">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>
              <strong>Analogía rápida:</strong> {errorCard.analogy}
            </span>
          </p>
          <ul className="list-disc space-y-1 pl-5 text-[var(--text-secondary)]">
            {errorCard.whatToCheck.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
          <Link
            href={`/glosario?q=${encodeURIComponent(errorCard.glossarySlug)}`}
            className="inline-flex items-center gap-1.5 font-medium text-blue-400 hover:text-blue-300"
          >
            <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
            Abrir concepto relacionado en el Glosario Vivo →
          </Link>
        </div>
      ) : null}

      {/* Resultados del calificador automático */}
      {gradeOutcome ? (
        <div
          data-testid="grade-outcome-panel"
          className="space-y-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-semibold text-xs">
              {gradeOutcome.status === "passed" ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-300">¡Todas las pruebas aprobadas!</span>
                </>
              ) : gradeOutcome.status === "cheat_detected" ? (
                <>
                  <ShieldAlert className="h-4 w-4 text-rose-400" aria-hidden="true" />
                  <span className="text-rose-300">Envío bloqueado por integridad académica</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <span className="text-amber-200">Algunas pruebas requieren ajustes</span>
                </>
              )}
            </span>

            {gradeOutcome.hiddenSummary.total > 0 ? (
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Pruebas ocultas: {gradeOutcome.hiddenSummary.passed}/
                {gradeOutcome.hiddenSummary.total}
              </span>
            ) : null}
          </div>

          {gradeOutcome.publicResults.length > 0 ? (
            <ul className="space-y-1.5">
              {gradeOutcome.publicResults.map((test) => (
                <li
                  key={test.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{test.name}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{test.message}</p>
                  </div>
                  <span
                    className={
                      test.passed
                        ? "shrink-0 font-mono text-[11px] text-emerald-400"
                        : "shrink-0 font-mono text-[11px] text-rose-400"
                    }
                  >
                    {test.passed ? "PASS" : "FAIL"}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  return (
    <LessonViewer
      {...props}
      diagnostics={diagnostics}
      consoleModel={{
        stdout,
        stderr,
        exitCode,
        durationMs,
        running,
        grading,
        customPanel: errorCard || gradeOutcome ? customPanel : undefined,
      }}
      onRunCode={handleRunCode}
      onSubmitCode={handleSubmitCode}
    />
  );
}
