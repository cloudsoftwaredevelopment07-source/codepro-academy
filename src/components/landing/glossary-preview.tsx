"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, ArrowRight, BookMarked, Lightbulb } from "lucide-react";
import { cn } from "@/lib/cn";

interface PreviewTerm {
  slug: string;
  term: string;
  category: string;
  oneLiner: string;
  analogy: string;
  analogyLimit: string;
  snippet: string;
}

const PREVIEW_TERMS: PreviewTerm[] = [
  {
    slug: "variable",
    term: "Variable (Etiqueta en memoria)",
    category: "Memoria y Modelo Mental",
    oneLiner:
      "Un nombre simbólico que apunta a un objeto o valor en memoria, no una caja física donde 'metes' cosas.",
    analogy:
      "Piensa en una etiqueta adhesiva con un cordón atado a un expediente en un archivo: dos etiquetas distintas pueden apuntar al mismo expediente.",
    analogyLimit:
      "En lenguajes con tipos valor (como int o struct en C# y primitivos en Java), copiar una variable sí duplica el contenido numérico en la pila en lugar de compartir el mismo objeto en el montón.",
    snippet: "a = [1, 2]\nb = a          # misma lista en Python\nb.append(3)    # a ahora también ve [1, 2, 3]",
  },
  {
    slug: "pila-y-monton",
    term: "Pila (Stack) vs. Montón (Heap)",
    category: "Máquina Nocional",
    oneLiner:
      "La pila guarda el orden de llamadas y marcos temporales; el montón almacena objetos dinámicos que sobreviven fuera de un bloque puntual.",
    analogy:
      "La pila es como una torre de bandejas de cafetería (la última que pones es la primera que retiras); el montón es una bodega con casilleros numerados por dirección.",
    analogyLimit:
      "En la realidad, los compiladores JIT (Java 25 / .NET 10) aplican análisis de escape y pueden optimizar objetos pequeños sin asignarlos realmente en el montón.",
    snippet: "// Java 25: primitivo en pila, objeto en montón\nint edad = 21;\nvar nombres = new ArrayList<String>();",
  },
  {
    slug: "falso-amigo",
    term: "Falso Amigo Sintáctico (FCC)",
    category: "Transferencia Multi-Lenguaje",
    oneLiner:
      "Un operador o palabra clave que se escribe igual en Python, Java y C#, pero produce resultados diferentes en tiempo de ejecución.",
    analogy:
      "Como la palabra 'embarazada' y 'embarrassed': se parecen a primera vista, pero suponer que significan lo mismo provoca malentendidos inmediatos.",
    analogyLimit:
      "No todos los operadores compartidos son trampas; los falsos amigos se concentran en división entera /, igualdad == en textos, alcance de variables y mutabilidad.",
    snippet: "// Python: 5 / 2 == 2.5\n// Java & C#: 5 / 2 == 2 (división entera)",
  },
];

export function GlossaryPreview() {
  const defaultTerm = PREVIEW_TERMS[0]!;
  const [selectedSlug, setSelectedSlug] = useState<string>(defaultTerm.slug);
  const current = PREVIEW_TERMS.find((item) => item.slug === selectedSlug) ?? defaultTerm;

  return (
    <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="space-y-3">
        {PREVIEW_TERMS.map((item) => {
          const active = item.slug === current.slug;
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => setSelectedSlug(item.slug)}
              className={cn(
                "w-full rounded-2xl border p-4 text-left transition-all cursor-pointer",
                active
                  ? "border-blue-500/50 bg-blue-500/10 shadow-lg shadow-blue-950/30"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-2)]",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-blue-300">{item.category}</span>
                <BookMarked className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              </div>
              <h3 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                {item.term}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.oneLiner}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                Ficha del Glosario Vivo
              </p>
              <h3 className="mt-1 text-xl font-bold text-[var(--text-primary)]">{current.term}</h3>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              Analogía cotidiana
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
              {current.analogy}
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              Dónde se rompe la analogía (rigor técnico)
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {current.analogyLimit}
            </p>
          </div>

          <pre className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[#0b0d13] p-4 font-mono text-xs leading-6 text-zinc-100">
            <code>{current.snippet}</code>
          </pre>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
          <span className="text-xs text-[var(--text-muted)]">
            30 términos con ejemplos en Python 3.14, Java 25 y C# 14
          </span>
          <Link
            href="/glosario"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300"
          >
            Explorar glosario completo
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
