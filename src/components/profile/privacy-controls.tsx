"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PrivacyControls() {
  const router = useRouter();
  const [confirmPhrase, setConfirmPhrase] = useState("");
  const [revokeCredentials, setRevokeCredentials] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDeleteAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFeedback(null);
    setDeleting(true);

    try {
      const response = await fetch("/api/privacy/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmPhrase, revokeCredentials }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!response.ok) {
        setError(payload.error ?? "No pudimos procesar la solicitud.");
        return;
      }
      setFeedback(payload.message ?? "Solicitud completada.");
      setTimeout(() => {
        router.replace("/");
        router.refresh();
      }, 1500);
    } catch {
      setError("Error de red al contactar el servidor.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Portabilidad / Exportación */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold">Exportar mis datos personales (JSON)</h2>
            <p className="max-w-xl text-xs leading-relaxed text-[var(--text-secondary)]">
              Conforme a la Ley 787 de Nicaragua y el Art. 20 del GDPR, puedes descargar una copia
              estructurada en formato JSON con tu perfil, progreso de lecciones, envíos y
              credenciales emitidas.
            </p>
          </div>
          <Button asChild variant="secondary">
            <a href="/api/privacy/export" download>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Descargar JSON</span>
            </a>
          </Button>
        </div>
      </section>

      {/* Eliminación / anonimización */}
      <section className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-red-200">
              Eliminar o anonimizar mi cuenta
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Esta acción elimina tu perfil, tu progreso de estudio y cierra tu sesión de forma
              irreversible. Puedes elegir si deseas conservar la verificación criptográfica de tus
              certificados emitidos de forma anonimizada o revocarlos por completo.
            </p>
          </div>
        </div>

        <form onSubmit={handleDeleteAccount} className="space-y-4">
          <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={revokeCredentials}
              onChange={(e) => setRevokeCredentials(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[var(--border-strong)] bg-[var(--bg-canvas)]"
            />
            <span>
              También revocar mis credenciales Open Badges 3.0 emitidas (si no marcas esta opción,
              tu nombre será anonimizado pero los certificados conservarán su validez histórica).
            </span>
          </label>

          <div className="space-y-1.5">
            <label htmlFor="confirm-delete" className="block text-xs font-medium">
              Escribe <code className="font-mono text-red-300">ELIMINAR MI CUENTA</code> para confirmar
            </label>
            <Input
              id="confirm-delete"
              value={confirmPhrase}
              onChange={(e) => setConfirmPhrase(e.target.value)}
              placeholder="ELIMINAR MI CUENTA"
              required
            />
          </div>

          {error && (
            <div role="alert" className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}

          {feedback && (
            <div role="status" className="rounded-lg bg-emerald-500/15 px-3 py-2 text-xs text-emerald-200">
              {feedback}
            </div>
          )}

          <Button
            type="submit"
            variant="danger"
            disabled={deleting || confirmPhrase !== "ELIMINAR MI CUENTA"}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{deleting ? "Procesando eliminación..." : "Confirmar eliminación definitiva"}</span>
          </Button>
        </form>
      </section>
    </div>
  );
}
