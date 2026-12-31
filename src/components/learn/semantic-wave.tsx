import type { Lesson } from "@/content/schema";

export function SemanticWave({ steps }: { steps: Lesson["semanticWave"] }) {
  return (
    <ol className="grid gap-3">
      {steps.map((step) => (
        <li key={step.id} className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">
            {step.direction} · {step.label}
          </p>
          <p className="mt-2 text-slate-700">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
