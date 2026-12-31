import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "python" | "java" | "csharp" | "success" | "warning" | "danger";

const TONE_CLASSES: Record<Tone, string> = {
  neutral:
    "border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--text-secondary)]",
  python: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  java: "border-orange-500/30 bg-orange-500/10 text-orange-300",
  csharp: "border-purple-500/30 bg-purple-500/10 text-purple-300",
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  warning: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  danger: "border-red-500/30 bg-red-500/10 text-red-300",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
