"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Layers,
  Sparkles,
  Waves,
} from "lucide-react";
import { GlossaryPopover } from "@/components/glossary/glossary-popover";
import { type CodeDiagnosticItem } from "@/components/ide/code-lab-editor";
import { CodeWorkspace, type ConsoleViewModel } from "@/components/ide/code-workspace";
import { ParsonsExercise } from "@/components/ide/parsons-exercise";
import { FalseFriendCards } from "@/components/learn/false-friend-cards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CurriculumModule, GlossaryTerm, Language, Lesson } from "@/content/schemas";
import { cn } from "@/lib/cn";

type PrimmStage = "predict" | "run" | "investigate" | "modify" | "make";

const PRIMM_STEPS: { id: PrimmStage; label: string }[] = [
  { id: "predict", label: "1. Predict" },
  { id: "run", label: "2. Run" },
  { id: "investigate", label: "3. Investigate" },
  { id: "modify", label: "4. Modify" },
  { id: "make", label: "5. Make" },
];

export interface LessonViewerProps {
  curriculumModule: CurriculumModule;
  sectionTitle: string;
  lesson: Lesson;
  glossaryTerms: GlossaryTerm[];
  index: number;
  total: number;
  previous: Lesson | null;
  next: Lesson | null;
  initialCompleted: boolean;
  isAuthenticated?: boolean;
  diagnostics?: CodeDiagnosticItem[];
  consoleModel?: ConsoleViewModel;
  onRunCode?: (payload: { language: Language; code: string; stdin: string }) => void;
  onSubmitCode?: (payload: { language: Language; code: string; stdin: string }) => void;
}

export function LessonViewer({
  curriculumModule,
  sectionTitle,
  lesson,
  glossaryTerms,
  index,
  total,
  previous,
  next,
  initialCompleted,
  isAuthenticated = false,
  diagnostics = [],
  consoleModel,
  onRunCode,
  onSubmitCode,
}: LessonViewerProps) {
  const router = useRouter();
  const [primmStage, setPrimmStage] = useState<PrimmStage>("predict");
  const [selectedPrediction, setSelectedPrediction] = useState<number | null>(null);
  const [predictionSubmitted, setPredictionSubmitted] = useState(false);
  const [predictionNotice, setPredictionNotice] = useState(false);
  const [completed, setCompleted] = useState(initialCompleted);
  const [completing, setCompleting] = useState(false);

  const progressPct = Math.round(((index + 1) / total) * 100);
  const prevHref = previous ? `/aprender/${previous.moduleSlug}/${previous.slug}` : null;
  const nextHref = next ? `/aprender/${next.moduleSlug}/${next.slug}` : null;

  function confirmPrediction() {
    if (selectedPrediction === null) return;
    setPredictionSubmitted(true);
    setPredictionNotice(false);
    const chosen = lesson.primm.predictOptions[selectedPrediction] ?? "";
    void fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonSlug: lesson.slug,
        moduleSlug: curriculumModule.slug,
        primmStage: "run",
        predictionText: chosen,
      }),
    }).catch(() => undefined);
  }

  async function handleCompleteAndAdvance() {
    setCompleting(true);
    setCompleted(true);
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonSlug: lesson.slug,
          moduleSlug: curriculumModule.slug,
          completed: true,
        }),
      });
    } catch {
      // Sincronización optimista en segundo plano.
    } finally {
      setCompleting(false);
      if (nextHref) {
        router.push(nextHref);
      } else {
        router.push("/certificados");
      }
    }
  }

  const theoryContent = (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            tone={
              lesson.language === "python"
                ? "python"
                : lesson.language === "java"
                  ? "java"
                  : "csharp"
            }
          >
            {lesson.language === "python"
              ? "Python 3.14"
              : lesson.language === "java"
                ? "Java 25 LTS"
                : "C# 14 (.NET 10)"}
          </Badge>
          <Badge>{curriculumModule.code}</Badge>
          <span className="text-xs text-[var(--text-muted)]">{lesson.durationMin} min estimados</span>
          {completed ? <Badge tone="success">Completada</Badge> : null}
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {lesson.title}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{lesson.subtitle}</p>

        <ul className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs text-[var(--text-secondary)]">
          <li className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-blue-400">
            Objetivos de esta lección
          </li>
          {lesson.objectives.map((obj) => (
            <li key={obj} className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <span>{obj}</span>
            </li>
          ))}
        </ul>

        {glossaryTerms.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 py-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Glosario clave:
            </span>
            {glossaryTerms.map((term) => (
              <GlossaryPopover key={term.slug} term={term} />
            ))}
          </div>
        ) : null}
      </div>

      {/* Onda Semántica */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-400">
          <Waves className="h-4 w-4" aria-hidden="true" />
          <span>Onda Semántica (Cotidiano → Formal → Ingeniería)</span>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {lesson.semanticWave.unpack.heading}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {lesson.semanticWave.unpack.body}
            </p>
            <p className="mt-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/8 px-3 py-2 text-xs leading-relaxed text-emerald-200">
              <strong>Ejemplo real:</strong> {lesson.semanticWave.unpack.realWorldExample}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {lesson.semanticWave.formalize.heading}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {lesson.semanticWave.formalize.body}
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-[var(--text-primary)]">
              {lesson.semanticWave.formalize.keyRules.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" aria-hidden="true" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {lesson.semanticWave.repack.heading}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {lesson.semanticWave.repack.body}
            </p>
            <p className="mt-2.5 rounded-xl border border-blue-500/25 bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-200">
              <strong>Regla de ingeniería:</strong> {lesson.semanticWave.repack.engineeringTakeaway}
            </p>
          </div>
        </div>
      </section>

      {lesson.subgoals && lesson.subgoals.length > 0 ? (
        <section className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span>Subgoal Labeling (estructura mental paso a paso)</span>
          </div>
          <ol className="grid gap-2 sm:grid-cols-2">
            {lesson.subgoals.map((item) => (
              <li
                key={item.step}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 text-xs"
              >
                <p className="font-semibold text-[var(--text-primary)]">{item.step}</p>
                <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                  {item.explanation}
                </p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* Problema de Parsons interactivo cuando la lección lo incluye */}
      {lesson.parsons ? <ParsonsExercise problem={lesson.parsons} /> : null}

      {/* Estaciones PRIMM */}
      <section
        data-testid="primm-panel"
        className={cn(
          "space-y-3 rounded-2xl border bg-[var(--bg-surface)] p-4 transition-colors",
          predictionNotice ? "border-amber-400 ring-2 ring-amber-400/30" : "border-blue-500/25",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Estaciones PRIMM
          </span>
          <span className="text-[11px] text-[var(--text-muted)]">
            {predictionSubmitted ? "Predicción registrada ✓" : "Completa Predict antes del primer Run"}
          </span>
        </div>

        {predictionNotice ? (
          <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            Registra tu predicción aquí para desbloquear la ejecución guiada (PRIMM Predict → Run).
          </p>
        ) : null}

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Estaciones PRIMM">
          {PRIMM_STEPS.map((step) => (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={primmStage === step.id}
              onClick={() => setPrimmStage(step.id)}
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                primmStage === step.id
                  ? "border-blue-500/60 bg-blue-500/15 text-blue-200"
                  : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
              )}
            >
              {step.label}
            </button>
          ))}
        </div>

        {primmStage === "predict" ? (
          <div className="space-y-3 pt-1">
            <p className="text-sm leading-relaxed text-[var(--text-primary)]">
              {lesson.primm.predictPrompt}
            </p>
            <div className="space-y-2">
              {lesson.primm.predictOptions.map((option, idx) => {
                const isSelected = selectedPrediction === idx;
                const isCorrect = idx === lesson.primm.predictCorrectIndex;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedPrediction(idx)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer",
                      predictionSubmitted && isCorrect
                        ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-100"
                        : predictionSubmitted && isSelected && !isCorrect
                          ? "border-rose-500/60 bg-rose-500/15 text-rose-100"
                          : isSelected
                            ? "border-blue-500/60 bg-blue-500/15 text-blue-100"
                            : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]",
                    )}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current font-mono text-[10px]">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                size="sm"
                data-testid="confirm-prediction-btn"
                disabled={selectedPrediction === null}
                onClick={confirmPrediction}
              >
                Registrar predicción y desbloquear Run
              </Button>
              {predictionSubmitted ? (
                <button
                  type="button"
                  onClick={() => setPrimmStage("run")}
                  className="text-xs font-medium text-blue-400 hover:text-blue-300 cursor-pointer"
                >
                  Ir a Run →
                </button>
              ) : null}
            </div>

            {predictionSubmitted ? (
              <p className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-200">
                <strong>Explicación:</strong> {lesson.primm.predictExplanation}
              </p>
            ) : null}
          </div>
        ) : null}

        {primmStage === "run" ? (
          <div className="space-y-2 pt-1 text-sm text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">Objetivo de ejecución</p>
            <p className="leading-relaxed">{lesson.primm.runGoal}</p>
          </div>
        ) : null}

        {primmStage === "investigate" ? (
          <div className="space-y-2 pt-1 text-xs text-[var(--text-secondary)]">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Preguntas de investigación en memoria
            </p>
            <ul className="space-y-2">
              {lesson.primm.investigateQuestions.map((q) => (
                <li
                  key={q}
                  className="flex items-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3"
                >
                  <HelpCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400"
                    aria-hidden="true"
                  />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {primmStage === "modify" ? (
          <div className="space-y-2 pt-1 text-sm text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">Reto de modificación guiada</p>
            <p className="leading-relaxed">{lesson.primm.modifyTask}</p>
          </div>
        ) : null}

        {primmStage === "make" ? (
          <div className="space-y-2 pt-1 text-sm text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">Construcción evaluada (Make)</p>
            <p className="leading-relaxed">{lesson.primm.makeTask}</p>
          </div>
        ) : null}
      </section>

      {lesson.falseFriends && lesson.falseFriends.length > 0 ? (
        <FalseFriendCards cards={lesson.falseFriends} />
      ) : null}
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col lg:min-h-screen">
      {/* Cabecera fija con migas de pan interactivas y barra de progreso */}
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 py-3 backdrop-blur-md lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Migas de pan"
            className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]"
          >
            <Link href="/aprender" className="hover:text-[var(--text-primary)]">
              Ruta
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <Link href="/aprender" className="truncate hover:text-[var(--text-primary)]">
              {curriculumModule.code} · {curriculumModule.title}
            </Link>
            <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 sm:inline" aria-hidden="true" />
            <span className="hidden truncate sm:inline">{sectionTitle}</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-[var(--text-primary)]">
              Lección {index + 1} de {total}
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[var(--bg-base)] sm:w-32">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span
              data-testid="lesson-progress-indicator"
              className="font-mono text-[11px] text-[var(--text-secondary)]"
            >
              {index + 1}/{total} ({progressPct}%)
            </span>
          </div>
        </div>
      </header>

      {/* Espacio de laboratorio dividido (CodeMirror 6 + Teoría + Consola) */}
      <CodeWorkspace
        lesson={lesson}
        theoryPanel={theoryContent}
        isAuthenticated={isAuthenticated}
        predictionUnlocked={predictionSubmitted}
        diagnostics={diagnostics}
        consoleModel={consoleModel}
        onRunCode={onRunCode}
        onSubmitCode={onSubmitCode}
        onRequirePrediction={() => {
          setPrimmStage("predict");
          setPredictionNotice(true);
        }}
      />

      {/* Footer persistente de navegación secuencial (fijo en laptop, flujo claro en móvil sin tapar controles) */}
      <footer
        data-testid="lesson-nav-footer"
        className="z-20 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-strong)] bg-[var(--bg-surface)]/95 px-4 py-3 backdrop-blur-md lg:sticky lg:bottom-0 lg:px-6"
      >
        <div>
          {prevHref ? (
            <Button asChild variant="secondary" size="sm">
              <Link href={prevHref} data-testid="prev-lesson-link">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Lección anterior</span>
              </Link>
            </Button>
          ) : (
            <Button asChild variant="ghost" size="sm">
              <Link href="/aprender">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Volver al catálogo</span>
              </Link>
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="success"
            size="sm"
            disabled={completing}
            onClick={handleCompleteAndAdvance}
            data-testid="complete-and-advance-btn"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{nextHref ? "Completar y avanzar →" : "Completar ruta →"}</span>
          </Button>

          {nextHref ? (
            <Button asChild variant="secondary" size="sm">
              <Link href={nextHref} data-testid="next-lesson-link">
                <span>Siguiente lección</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <Button asChild variant="secondary" size="sm">
              <Link href="/certificados">
                <span>Ver certificaciones</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
