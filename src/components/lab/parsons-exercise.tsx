"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

export type ParsonsLine = {
  id: string;
  text: string;
  indent: number;
  distractor?: boolean;
};

export function moveLine(lines: ParsonsLine[], id: string, direction: -1 | 1): ParsonsLine[] {
  const index = lines.findIndex((line) => line.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= lines.length) return lines;
  const next = [...lines];
  const current = next[index];
  const swap = next[target];
  if (!current || !swap) return lines;
  next[index] = swap;
  next[target] = current;
  return next;
}

export function changeIndent(lines: ParsonsLine[], id: string, delta: number): ParsonsLine[] {
  return lines.map((line) =>
    line.id === id ? { ...line, indent: Math.max(0, line.indent + delta) } : line,
  );
}

export function ParsonsExercise({
  prompt,
  initialLines,
  solutionIds,
}: {
  prompt: string;
  initialLines: ParsonsLine[];
  solutionIds: string[];
}) {
  const [pool, setPool] = useState(initialLines);
  const [answer, setAnswer] = useState<ParsonsLine[]>([]);
  const [message, setMessage] = useState("");

  const remaining = useMemo(
    () => pool.filter((line) => !answer.some((item) => item.id === line.id)),
    [pool, answer],
  );

  function addLine(line: ParsonsLine) {
    setAnswer((current) => [...current, { ...line }]);
  }

  function removeLine(id: string) {
    setAnswer((current) => current.filter((line) => line.id !== id));
  }

  function check() {
    const ids = answer.filter((line) => !line.distractor).map((line) => line.id);
    const ok = ids.length === solutionIds.length && ids.every((id, index) => id === solutionIds[index]);
    setMessage(ok ? "El orden es correcto." : "Todavía hay líneas fuera de orden o distractores.");
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="text-lg font-semibold">Problema de Parsons</h3>
      <p className="mt-2 text-sm text-slate-700">{prompt}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-sm font-medium">Piezas disponibles</p>
          <ul className="mt-2 space-y-2">
            {remaining.map((line) => (
              <li key={line.id}>
                <button
                  type="button"
                  draggable
                  onDragStart={(event) => event.dataTransfer.setData("text/plain", line.id)}
                  className="min-h-11 w-full rounded-xl bg-slate-100 px-3 text-left font-mono text-sm"
                  onClick={() => addLine(line)}
                >
                  Añadir: {line.text}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            const id = event.dataTransfer.getData("text/plain");
            const line = pool.find((item) => item.id === id);
            if (line) addLine(line);
          }}
        >
          <p className="text-sm font-medium">Tu solución</p>
          <ul className="mt-2 space-y-2">
            {answer.map((line) => (
              <li
                key={line.id}
                tabIndex={0}
                className="rounded-xl border border-slate-200 p-2"
                onKeyDown={(event) => {
                  if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setAnswer((current) => moveLine(current, line.id, -1));
                  }
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setAnswer((current) => moveLine(current, line.id, 1));
                  }
                  if (event.key === "Tab" && event.shiftKey === false && event.altKey) {
                    event.preventDefault();
                    setAnswer((current) => changeIndent(current, line.id, 1));
                  }
                }}
              >
                <pre className="overflow-x-auto text-sm" style={{ paddingLeft: `${line.indent * 16}px` }}>
                  {line.text}
                </pre>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button type="button" variant="outline" onClick={() => setAnswer((current) => moveLine(current, line.id, -1))}>
                    Subir
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setAnswer((current) => moveLine(current, line.id, 1))}>
                    Bajar
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setAnswer((current) => changeIndent(current, line.id, 1))}>
                    Indentar
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setAnswer((current) => changeIndent(current, line.id, -1))}>
                    Desindentar
                  </Button>
                  <Button type="button" variant="secondary" onClick={() => removeLine(line.id)}>
                    Quitar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" onClick={check}>
          Comprobar orden
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setAnswer([]);
            setPool(initialLines);
            setMessage("");
          }}
        >
          Reiniciar
        </Button>
      </div>
      {message ? <p className="mt-3 text-sm text-teal-800">{message}</p> : null}
    </section>
  );
}
