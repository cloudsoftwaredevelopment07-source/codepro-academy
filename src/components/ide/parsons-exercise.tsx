"use client";

import { useState, type DragEvent, type KeyboardEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  IndentDecrease,
  IndentIncrease,
  Plus,
  RotateCcw,
  Trash2,
  XCircle,
} from "lucide-react";
import type { ParsonsBlock, ParsonsProblem } from "@/content/schemas";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

interface PlacedBlock {
  block: ParsonsBlock;
  indent: number;
}

function deterministicShuffle(blocks: ParsonsBlock[]): ParsonsBlock[] {
  const copy = [...blocks];
  // Desorden determinista (sin hidratación no determinista)
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (i * 3 + 1) % (i + 1);
    const temp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = temp;
  }
  return copy;
}

export function ParsonsExercise({ problem }: { problem: ParsonsProblem }) {
  const [pool, setPool] = useState<ParsonsBlock[]>(() => deterministicShuffle(problem.blocks));
  const [solution, setSolution] = useState<PlacedBlock[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    status: "idle" | "pass" | "fail";
    message: string;
  }>({ status: "idle", message: "" });

  function addToSolution(block: ParsonsBlock) {
    setPool((prev) => prev.filter((item) => item.id !== block.id));
    setSolution((prev) => [...prev, { block, indent: 0 }]);
    setFeedback({ status: "idle", message: "" });
  }

  function removeFromSolution(index: number) {
    const target = solution[index];
    if (!target) return;
    setSolution((prev) => prev.filter((_, idx) => idx !== index));
    setPool((prev) => [...prev, target.block]);
    setFeedback({ status: "idle", message: "" });
  }

  function moveSolution(index: number, direction: -1 | 1) {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= solution.length) return;
    setSolution((prev) => {
      const copy = [...prev];
      const current = copy[index]!;
      copy[index] = copy[nextIdx]!;
      copy[nextIdx] = current;
      return copy;
    });
    setFeedback({ status: "idle", message: "" });
  }

  function adjustIndent(index: number, delta: -1 | 1) {
    setSolution((prev) =>
      prev.map((item, idx) =>
        idx === index
          ? { ...item, indent: Math.max(0, Math.min(4, item.indent + delta)) }
          : item,
      ),
    );
    setFeedback({ status: "idle", message: "" });
  }

  function handleKeyControls(event: KeyboardEvent<HTMLLIElement>, index: number) {
    if (event.key === "ArrowUp" && (event.altKey || event.ctrlKey)) {
      event.preventDefault();
      moveSolution(index, -1);
    } else if (event.key === "ArrowDown" && (event.altKey || event.ctrlKey)) {
      event.preventDefault();
      moveSolution(index, 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      adjustIndent(index, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      adjustIndent(index, -1);
    }
  }

  function handleDragStart(event: DragEvent<HTMLLIElement>, index: number) {
    setDragIndex(index);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  }

  function handleDrop(event: DragEvent<HTMLLIElement>, targetIndex: number) {
    event.preventDefault();
    const sourceIndex = dragIndex ?? Number(event.dataTransfer.getData("text/plain"));
    setDragIndex(null);
    if (Number.isNaN(sourceIndex) || sourceIndex === targetIndex) return;
    setSolution((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(sourceIndex, 1);
      if (!moved) return prev;
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
    setFeedback({ status: "idle", message: "" });
  }

  function resetAll() {
    setPool(deterministicShuffle(problem.blocks));
    setSolution([]);
    setFeedback({ status: "idle", message: "" });
  }

  function verifySolution() {
    const expectedBlocks = problem.blocks
      .filter((b) => !b.distractor)
      .sort((a, b) => a.expectedOrder - b.expectedOrder);

    const distractorUsed = solution.find((item) => item.block.distractor);
    if (distractorUsed) {
      setFeedback({
        status: "fail",
        message:
          distractorUsed.block.hint ??
          `Incluiste un bloque distractor ("${distractorUsed.block.code}"). Retíralo de tu solución.`,
      });
      return;
    }

    if (solution.length !== expectedBlocks.length) {
      setFeedback({
        status: "fail",
        message: `Tu algoritmo tiene ${solution.length} bloque(s), pero necesita exactamente ${expectedBlocks.length} bloque(s) válidos.`,
      });
      return;
    }

    for (let i = 0; i < expectedBlocks.length; i++) {
      const expected = expectedBlocks[i]!;
      const actual = solution[i]!;
      if (actual.block.id !== expected.id) {
        setFeedback({
          status: "fail",
          message: `Revisa la línea ${i + 1}: el bloque "${actual.block.code}" está fuera de orden.`,
        });
        return;
      }
      if (actual.indent !== expected.expectedIndent) {
        setFeedback({
          status: "fail",
          message: `El orden de la línea ${i + 1} es correcto, pero su indentación es nivel ${actual.indent} y debería ser nivel ${expected.expectedIndent}.`,
        });
        return;
      }
    }

    setFeedback({
      status: "pass",
      message:
        "¡Excelente! Orden e indentación exactos. Tu modelo mental del flujo de control es correcto.",
    });
  }

  return (
    <section
      data-testid="parsons-exercise"
      className="min-w-0 space-y-4 overflow-hidden rounded-2xl border border-purple-500/30 bg-[var(--bg-surface)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-400">
            Problema de Parsons interactivo
          </p>
          <h3 className="mt-0.5 text-base font-bold text-[var(--text-primary)]">{problem.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {problem.prompt}
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={resetAll}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reiniciar</span>
        </Button>
      </div>

      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        {/* Banco de bloques disponibles */}
        <div className="min-w-0 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Bloques disponibles ({pool.length})
          </p>
          {pool.length === 0 ? (
            <p className="py-4 text-center text-xs text-[var(--text-muted)]">
              Todos los bloques fueron movidos al área de solución.
            </p>
          ) : (
            <ul className="min-w-0 space-y-2">
              {pool.map((block) => (
                <li
                  key={block.id}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2"
                >
                  <code className="min-w-0 flex-1 overflow-x-auto break-words font-mono text-xs text-zinc-100">
                    {block.code}
                  </code>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    aria-label={`Agregar bloque: ${block.code}`}
                    onClick={() => addToSolution(block)}
                    className="h-8 shrink-0 px-2.5"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Agregar</span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Área de solución ordenable e indentable */}
        <div className="min-w-0 space-y-2 rounded-xl border border-blue-500/25 bg-[#0b0d13] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              Tu algoritmo ({solution.length})
            </p>
            <span className="text-[10px] text-[var(--text-muted)]">
              Arrastra, usa botones o teclado (←/→ indentar, Alt+↑/↓ mover)
            </span>
          </div>

          {solution.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[var(--border-subtle)] py-8 text-center text-xs text-[var(--text-muted)]">
              Agrega bloques desde la izquierda para armar el algoritmo en orden.
            </p>
          ) : (
            <ol className="min-w-0 space-y-2" data-testid="parsons-solution-list">
              {solution.map((item, idx) => (
                <li
                  key={item.block.id}
                  tabIndex={0}
                  draggable
                  onKeyDown={(e) => handleKeyControls(e, idx)}
                  onDragStart={(e) => handleDragStart(e, idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDrop(e, idx)}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <div
                    className="flex min-w-0 flex-1 items-center gap-2"
                    style={{ paddingLeft: `${item.indent * 12}px` }}
                  >
                    <GripVertical
                      className="h-4 w-4 shrink-0 cursor-grab text-[var(--text-muted)]"
                      aria-hidden="true"
                    />
                    <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                      L{idx + 1}·I{item.indent}
                    </span>
                    <code className="min-w-0 break-words font-mono text-xs text-zinc-100">
                      {item.block.code}
                    </code>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label="Subir bloque"
                      disabled={idx === 0}
                      onClick={() => moveSolution(idx, -1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Bajar bloque"
                      disabled={idx === solution.length - 1}
                      onClick={() => moveSolution(idx, 1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Desindentar bloque"
                      disabled={item.indent === 0}
                      onClick={() => adjustIndent(idx, -1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <IndentDecrease className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Indentar bloque"
                      disabled={item.indent >= 4}
                      onClick={() => adjustIndent(idx, 1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <IndentIncrease className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Quitar bloque"
                      onClick={() => removeFromSolution(idx)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" size="sm" onClick={verifySolution} data-testid="parsons-verify-btn">
          Verificar algoritmo
        </Button>

        {feedback.status !== "idle" ? (
          <p
            role="status"
            className={cn(
              "flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium",
              feedback.status === "pass"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : "border-rose-500/40 bg-rose-500/10 text-rose-200",
            )}
          >
            {feedback.status === "pass" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </p>
        ) : null}
      </div>
    </section>
  );
}
