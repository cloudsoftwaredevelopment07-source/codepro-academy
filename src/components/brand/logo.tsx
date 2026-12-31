import { Terminal } from "lucide-react";
import { cn } from "@/lib/cn";

export function BrandLogo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 via-blue-600 to-purple-600 text-white shadow-sm shadow-blue-950/60 ring-1 ring-white/15">
        <Terminal className="h-4 w-4" aria-hidden="true" />
      </span>
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
            CodePro <span className="text-blue-400">Academy</span>
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Py · Java · C#
          </span>
        </span>
      ) : null}
    </span>
  );
}
