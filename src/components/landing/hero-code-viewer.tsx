"use client";

import { useState } from "react";
import { Check, Sparkles, Terminal } from "lucide-react";
import { cn } from "@/lib/cn";

type LangTab = "python" | "java" | "csharp";

interface SampleSpec {
  id: LangTab;
  label: string;
  version: string;
  filename: string;
  accentClass: string;
  dotClass: string;
  code: string[];
  output: string;
  equivalences: { label: string; detail: string }[];
}

const SAMPLES: Record<LangTab, SampleSpec> = {
  python: {
    id: "python",
    label: "Python",
    version: "3.14",
    filename: "beca_estudiante.py",
    accentClass: "border-blue-500/50 bg-blue-500/15 text-blue-200",
    dotClass: "bg-blue-400",
    code: [
      "def evaluar_beca(promedio: float, proyectos: int) -> str:",
      '    if promedio >= 90 and proyectos >= 3:',
      '        return "Beca Excelencia (100%)"',
      '    if promedio >= 80:',
      '        return "Beca Mérito (50%)"',
      '    return "Plan Estándar"',
      "",
      "resultado = evaluar_beca(92.5, 4)",
      'print(f"Estado: {resultado}")',
    ],
    output: "Estado: Beca Excelencia (100%)",
    equivalences: [
      { label: "Entrada sin ceremonias", detail: "Código ejecutable directo en el navegador vía Pyodide." },
      { label: "Tipado gradual", detail: "Anotaciones : float y -> str documentan contratos sin fricción." },
      { label: "f-strings", detail: 'f"Estado: {resultado}" equivale a $"" en C# y concatenación/format en Java.' },
    ],
  },
  java: {
    id: "java",
    label: "Java",
    version: "25 LTS · JEP 512",
    filename: "BecaEstudiante.java",
    accentClass: "border-orange-500/50 bg-orange-500/15 text-orange-200",
    dotClass: "bg-orange-400",
    code: [
      "String evaluarBeca(double promedio, int proyectos) {",
      "    if (promedio >= 90 && proyectos >= 3) {",
      '        return "Beca Excelencia (100%)";',
      "    }",
      "    if (promedio >= 80) {",
      '        return "Beca Mérito (50%)";',
      "    }",
      '    return "Plan Estándar";',
      "}",
      "",
      "void main() {",
      "    var resultado = evaluarBeca(92.5, 4);",
      '    IO.println("Estado: " + resultado);',
      "}",
    ],
    output: "Estado: Beca Excelencia (100%)",
    equivalences: [
      { label: "JEP 512 compacto", detail: "Adiós a public static void main(String[] args): usa void main() e IO.println()." },
      { label: "Compilación estricta", detail: "Los tipos double, int y String se verifican antes de ejecutar." },
      { label: "Bloques con llaves", detail: "El alcance depende de { }, no de la indentación como en Python." },
    ],
  },
  csharp: {
    id: "csharp",
    label: "C#",
    version: "14 · .NET 10",
    filename: "BecaEstudiante.cs",
    accentClass: "border-purple-500/50 bg-purple-500/15 text-purple-200",
    dotClass: "bg-purple-400",
    code: [
      "static string EvaluarBeca(double promedio, int proyectos) =>",
      "    (promedio, proyectos) switch",
      "    {",
      '        (>= 90, >= 3) => "Beca Excelencia (100%)",',
      '        (>= 80, _)    => "Beca Mérito (50%)",',
      '        _             => "Plan Estándar"',
      "    };",
      "",
      "var resultado = EvaluarBeca(92.5, 4);",
      'Console.WriteLine($"Estado: {resultado}");',
    ],
    output: "Estado: Beca Excelencia (100%)",
    equivalences: [
      { label: "Top-level statements", detail: "Ejecución directa en .NET 10 sin clase envolvente obligatoria." },
      { label: "Pattern matching", detail: "Expresión switch con tuplas expresa reglas de negocio de forma declarativa." },
      { label: "Interpolación", detail: '$"Estado: {resultado}" refleja el mismo patrón mental que f"" en Python.' },
    ],
  },
};

export function HeroCodeViewer() {
  const [active, setActive] = useState<LangTab>("python");
  const sample = SAMPLES[active];

  return (
    <div
      data-testid="hero-code-viewer"
      className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-base)] shadow-2xl shadow-black/60"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Comparador de lenguajes">
          {(["python", "java", "csharp"] as const).map((key) => {
            const item = SAMPLES[key];
            const isSelected = active === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActive(key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
                  isSelected
                    ? item.accentClass
                    : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]",
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", item.dotClass)} aria-hidden="true" />
                <span>{item.label}</span>
                <span className="hidden text-[10px] opacity-80 sm:inline">{item.version}</span>
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">{sample.filename}</span>
      </div>

      <div className="overflow-x-auto bg-[#0b0d13] px-4 py-4">
        <pre className="font-mono text-[13px] leading-6 text-zinc-100">
          {sample.code.map((line, index) => (
            <div key={`${sample.id}-${index}`} className="flex gap-4">
              <span className="w-5 shrink-0 select-none text-right text-xs text-zinc-600">
                {index + 1}
              </span>
              <code className="whitespace-pre">{line || " "}</code>
            </div>
          ))}
        </pre>
      </div>

      <div className="flex items-center justify-between gap-3 border-y border-[var(--border-subtle)] bg-[#0f131b] px-4 py-2.5 font-mono text-xs">
        <span className="inline-flex items-center gap-2 text-emerald-400">
          <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{sample.output}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300/80">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Mismo modelo mental
        </span>
      </div>

      <div className="grid gap-2.5 bg-[var(--bg-surface)] p-4 sm:grid-cols-3">
        {sample.equivalences.map((eq) => (
          <div
            key={eq.label}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3"
          >
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <Sparkles className="h-3 w-3 text-blue-400" aria-hidden="true" />
              {eq.label}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
              {eq.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
