"use client";

import { useMemo, useState } from "react";
import type { Diagnostic } from "@codemirror/lint";
import type { Exercise, GlossaryTerm, Lesson } from "@/content/schema";
import { CodeLabEditor, type LabLanguage } from "@/components/editor/code-lab-editor";
import { MobileSymbolBar } from "@/components/editor/mobile-symbol-bar";
import { useVisualViewportInset } from "@/components/editor/use-visual-viewport-inset";
import { ParsonsExercise } from "@/components/lab/parsons-exercise";
import { SemanticWave } from "@/components/learn/semantic-wave";
import { FalseFriendCards } from "@/components/learn/false-friend-cards";
import { CodeTabs } from "@/components/learn/code-tabs";
import { GlossaryPopover } from "@/components/glossary/glossary-popover";
import { Button } from "@/components/ui/button";
import { canRunAfterPredict } from "@/lib/primm/gate";
import { createPyodideWorker, runWithTimeout } from "@/lib/execution/pyodide-runner";
import { saveDraft } from "@/lib/storage/drafts-db";
import { enqueueSync } from "@/lib/offline/sync-queue";
import { translateError } from "@/lib/errors/translator";

type Tab = "teoria" | "codigo" | "consola";

export function LessonLab({
  lesson,
  glossary,
  exercise,
}: {
  lesson: Lesson;
  glossary: GlossaryTerm[];
  exercise: Exercise | null;
}) {
  const initialLanguage: LabLanguage =
    lesson.primaryLanguage === "java" || lesson.primaryLanguage === "csharp"
      ? lesson.primaryLanguage
      : "python";
  const [language, setLanguage] = useState<LabLanguage>(initialLanguage);
  const [code, setCode] = useState(
    lesson.primm.predict.starterCode || lesson.starterCode[initialLanguage] || "",
  );
  const [prediction, setPrediction] = useState("");
  const [stdin, setStdin] = useState("");
  const [consoleText, setConsoleText] = useState("");
  const [tab, setTab] = useState<Tab>("teoria");
  const [saveState, setSaveState] = useState("Guardado en dispositivo");
  const [diagnostics, setDiagnostics] = useState<Diagnostic[]>([]);
  const inset = useVisualViewportInset();
  const runEnabled = canRunAfterPredict(prediction);

  async function saveProgress(stage: "predict" | "run" | "investigate" | "modify" | "make") {
    const payload = {
      lessonId: lesson.id,
      primmStage: stage,
      predictionText: prediction,
    };
    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("progress");
      setSaveState("Sincronizado");
    } catch {
      await enqueueSync({
        idempotencyKey: crypto.randomUUID(),
        kind: "progress",
        payload: {
          lessonId: lesson.id,
          primmStage: stage,
          predictionText: prediction,
        },
        createdAt: Date.now(),
      });
      setSaveState("Guardado en dispositivo");
    }
  }

  const languageOptions = useMemo<LabLanguage[]>(() => ["python", "java", "csharp"], []);

  async function persist(nextCode: string) {
    setCode(nextCode);
    await saveDraft({
      key: `${lesson.id}:${language}`,
      code: nextCode,
      language,
      updatedAt: Date.now(),
      syncState: "local",
    });
    setSaveState("Guardado en dispositivo");
  }

  async function runCode() {
    if (!runEnabled) return;
    await saveProgress("run");
    setConsoleText("Ejecutando…");
    if (language === "python") {
      const worker = createPyodideWorker();
      const result = await runWithTimeout(worker, { code, stdin });
      worker.terminate();
      const output = `${result.stdout}${result.stderr}`.trim();
      if (result.stderr) {
        const card = translateError(result.stderr);
        setConsoleText(
          `${output}\n\n${card.quePaso}\n${card.analogiaRapida}\n${card.queRevisar}`,
        );
        setDiagnostics([
          {
            from: 0,
            to: Math.min(code.length, 1),
            severity: "error",
            message: `${card.quePaso} ${card.queRevisar}`,
          },
        ]);
      } else {
        setConsoleText(output || "El programa terminó sin imprimir nada.");
        setDiagnostics([]);
      }
      return;
    }

    const response = await fetch("/api/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language, code, stdin }),
    });
    const payload: unknown = await response.json();
    const data = payload as { stdout?: string; stderr?: string; error?: string };
    setConsoleText(data.error ?? `${data.stdout ?? ""}${data.stderr ?? ""}`);
  }

  async function submitMake() {
    if (!exercise) return;
    const response = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseSlug: exercise.slug,
        language: exercise.language,
        files: { ...exercise.starterFiles, ...(language === "python" ? { "solution.py": code } : {}) },
      }),
    });
    const payload: unknown = await response.json();
    setConsoleText(JSON.stringify(payload, null, 2));
  }

  return (
    <div className="space-y-4 pb-24 md:pb-0">
      <div className="flex gap-2 md:hidden">
        {(["teoria", "codigo", "consola"] as const).map((item) => (
          <button
            key={item}
            type="button"
            className={`min-h-11 flex-1 rounded-xl text-sm font-semibold ${tab === item ? "bg-teal-700 text-white" : "bg-white"}`}
            onClick={() => setTab(item)}
          >
            {item === "teoria" ? "Teoría" : item === "codigo" ? "Código" : "Consola y pruebas"}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className={`space-y-4 lg:col-span-1 ${tab !== "teoria" ? "hidden md:block" : ""}`}>
          <SemanticWave steps={lesson.semanticWave} />
          <FalseFriendCards items={lesson.falseFriends} />
          {glossary.length > 0 ? (
            <p className="text-sm text-slate-700">
              Términos:{" "}
              {glossary.map((term) => (
                <span key={term.slug} className="mr-2">
                  <GlossaryPopover term={term} />
                </span>
              ))}
            </p>
          ) : null}
        </section>

        <section className={`space-y-3 lg:col-span-1 ${tab !== "codigo" ? "hidden md:block" : ""}`}>
          <div className="flex flex-wrap gap-2">
            {languageOptions.map((item) => (
              <Button
                key={item}
                type="button"
                variant={language === item ? "default" : "outline"}
                onClick={() => {
                  setLanguage(item);
                  setCode(
                    lesson.starterCode[item] ??
                      (item === "python"
                        ? lesson.primm.predict.starterCode
                        : item === "java"
                          ? 'void main() {\n    IO.println("Hola desde Java 25");\n}'
                          : 'Console.WriteLine("Hola desde C# 14");'),
                  );
                }}
              >
                {item === "python" ? "Python" : item === "java" ? "Java" : "C#"}
              </Button>
            ))}
          </div>
          <label className="block text-sm font-medium">
            Predict: ¿qué crees que ocurrirá?
            <textarea
              className="mt-1 min-h-24 w-full rounded-xl border border-slate-300 p-3"
              value={prediction}
              onChange={(event) => setPrediction(event.target.value)}
              onBlur={() => {
                if (canRunAfterPredict(prediction)) void saveProgress("predict");
              }}
            />
          </label>
          <CodeLabEditor
            value={code}
            language={language}
            diagnostics={diagnostics}
            ligatures={false}
            fontSize={15}
            onChange={(value) => {
              void persist(value);
            }}
          />
          <p className="text-xs text-slate-500">{saveState}</p>
          <label className="block text-sm font-medium">
            Datos de entrada (stdin)
            <textarea
              className="mt-1 min-h-20 w-full rounded-xl border border-slate-300 p-3 font-mono"
              value={stdin}
              onChange={(event) => setStdin(event.target.value)}
            />
          </label>
          <Button type="button" onClick={() => void runCode()} disabled={!runEnabled}>
            Ejecutar
          </Button>
          {!runEnabled ? (
            <p className="text-sm text-slate-600">Escribe tu predicción antes de ejecutar.</p>
          ) : null}
        </section>

        <section className={`space-y-3 lg:col-span-1 ${tab !== "consola" ? "hidden md:block" : ""}`}>
          <h2 className="text-lg font-semibold">Consola y pruebas</h2>
          <pre className="min-h-40 overflow-x-auto rounded-2xl bg-slate-950 p-4 text-sm text-slate-50">
            {consoleText || "La salida aparecerá aquí."}
          </pre>
          <div>
            <h3 className="font-semibold">Investigate</h3>
            <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">
              {lesson.primm.investigate.questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </div>
          {lesson.primm.investigate.parsons ? (
            <ParsonsExercise
              prompt={lesson.primm.investigate.parsons.prompt}
              initialLines={lesson.primm.investigate.parsons.lines}
              solutionIds={lesson.primm.investigate.parsons.solutionIds}
            />
          ) : null}
          <div>
            <h3 className="font-semibold">Modify</h3>
            <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">
              {lesson.primm.modify.challenges.map((challenge) => (
                <li key={challenge}>{challenge}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold">Make</h3>
            <p className="mt-2 text-sm text-slate-700">{lesson.primm.make.prompt}</p>
            {exercise ? (
              <Button type="button" className="mt-3" onClick={() => void submitMake()}>
                Enviar entrega calificada
              </Button>
            ) : null}
          </div>
          <CodeTabs
            python={lesson.starterCode.python}
            java={lesson.starterCode.java}
            csharp={lesson.starterCode.csharp}
          />
        </section>
      </div>
      <MobileSymbolBar
        language={language}
        inset={inset}
        onInsert={(text) => {
          void persist(`${code}${text}`);
        }}
      />
    </div>
  );
}
