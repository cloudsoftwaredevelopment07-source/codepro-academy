import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { FalseFriendCard } from "@/content/schemas";

export function FalseFriendCards({ cards }: { cards: FalseFriendCard[] }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        <span>Tarjetas de Falsos Amigos (Python · Java 25 · C# 14)</span>
      </div>

      <div className="space-y-4">
        {cards.map((card) => (
          <article
            key={card.id}
            className="space-y-3 rounded-2xl border border-amber-500/25 bg-[var(--bg-surface)] p-4 sm:p-5"
          >
            <div>
              <p className="text-[11px] font-semibold text-amber-300">{card.concept}</p>
              <h3 className="text-base font-bold text-[var(--text-primary)]">{card.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {card.trapSummary}
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="space-y-1.5 rounded-xl border border-blue-500/25 bg-[#0b0d13] p-3">
                <p className="text-[11px] font-semibold text-blue-300">Python 3.14</p>
                <pre className="overflow-x-auto font-mono text-[11px] leading-5 text-zinc-100">
                  <code>{card.pythonCode}</code>
                </pre>
                <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {card.pythonBehavior}
                </p>
              </div>

              <div className="space-y-1.5 rounded-xl border border-orange-500/25 bg-[#0b0d13] p-3">
                <p className="text-[11px] font-semibold text-orange-300">Java 25 LTS</p>
                <pre className="overflow-x-auto font-mono text-[11px] leading-5 text-zinc-100">
                  <code>{card.javaCode}</code>
                </pre>
                <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {card.javaBehavior}
                </p>
              </div>

              <div className="space-y-1.5 rounded-xl border border-purple-500/25 bg-[#0b0d13] p-3">
                <p className="text-[11px] font-semibold text-purple-300">C# 14 (.NET 10)</p>
                <pre className="overflow-x-auto font-mono text-[11px] leading-5 text-zinc-100">
                  <code>{card.csharpCode}</code>
                </pre>
                <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {card.csharpBehavior}
                </p>
              </div>
            </div>

            <p className="flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-3 py-2 text-xs text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                <strong>Regla de oro:</strong> {card.ruleOfThumb}
              </span>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
