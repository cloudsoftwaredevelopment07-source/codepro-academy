import type { Language } from "@/content/schemas";
import type {
  CodeExecutionProvider,
  ExecutionRequest,
  ExecutionResult,
} from "@/lib/execution/types";

const DEFAULT_HARD_TIMEOUT_MS = 10_000;

export class PyodideWorkerRunner implements CodeExecutionProvider {
  readonly name = "pyodide-worker";
  private worker: Worker | null = null;
  private counter = 0;

  supports(language: Language): boolean {
    return language === "python";
  }

  private getOrCreateWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker("/pyodide-worker.js");
    }
    return this.worker;
  }

  terminate(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  async execute(request: ExecutionRequest): Promise<ExecutionResult> {
    if (typeof Worker === "undefined") {
      return {
        stdout: "",
        stderr: "Web Workers no disponibles en este entorno.",
        exitCode: 1,
        durationMs: 0,
        timedOut: false,
        provider: "pyodide-worker",
      };
    }

    const timeoutMs = request.timeoutMs ?? DEFAULT_HARD_TIMEOUT_MS;
    const worker = this.getOrCreateWorker();
    const jobId = `py-${++this.counter}-${Date.now()}`;
    const startedAt = Date.now();

    return new Promise<ExecutionResult>((resolve) => {
      const timer = setTimeout(() => {
        this.terminate();
        resolve({
          stdout: "",
          stderr: `TimeoutError: La ejecución excedió el límite de ${Math.round(timeoutMs / 1000)} segundos. Revisa si existe un bucle infinito en tu código.`,
          exitCode: 124,
          durationMs: Date.now() - startedAt,
          timedOut: true,
          provider: "pyodide-worker",
        });
      }, timeoutMs);

      function onMessage(event: MessageEvent<ExecutionResult & { id?: string }>) {
        if (event.data?.id !== jobId) return;
        clearTimeout(timer);
        worker.removeEventListener("message", onMessage);
        worker.removeEventListener("error", onError);
        resolve({
          stdout: event.data.stdout ?? "",
          stderr: event.data.stderr ?? "",
          exitCode: typeof event.data.exitCode === "number" ? event.data.exitCode : 0,
          durationMs: event.data.durationMs ?? Date.now() - startedAt,
          timedOut: Boolean(event.data.timedOut),
          provider: "pyodide-worker",
        });
      }

      const onError = (err: ErrorEvent) => {
        clearTimeout(timer);
        worker.removeEventListener("message", onMessage);
        worker.removeEventListener("error", onError);
        this.terminate();
        resolve({
          stdout: "",
          stderr: err.message || "Error inesperado al cargar el entorno Python en el navegador.",
          exitCode: 1,
          durationMs: Date.now() - startedAt,
          timedOut: false,
          provider: "pyodide-worker",
        });
      };

      worker.addEventListener("message", onMessage);
      worker.addEventListener("error", onError);
      worker.postMessage({
        id: jobId,
        code: request.code,
        stdin: request.stdin ?? "",
      });
    });
  }
}
