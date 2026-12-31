import { AlertCircle, CheckCircle2, Info } from "lucide-react";

type AuthAlertProps = {
  tone?: "error" | "success" | "info";
  title?: string;
  message: string;
};

export function AuthAlert({ tone = "error", title, message }: AuthAlertProps) {
  const styles =
    tone === "success"
      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
      : tone === "info"
        ? "border-blue-500/35 bg-blue-500/10 text-blue-200"
        : "border-rose-500/40 bg-rose-500/10 text-rose-200";

  const Icon =
    tone === "success" ? CheckCircle2 : tone === "info" ? Info : AlertCircle;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${styles}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="space-y-0.5">
        {title ? <p className="font-semibold">{title}</p> : null}
        <p className="leading-relaxed opacity-95">{message}</p>
      </div>
    </div>
  );
}
