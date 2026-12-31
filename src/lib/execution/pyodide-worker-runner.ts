import type { Language } from "@/content/schemas";
import type {
  CodeExecutionProvider,
  ExecutionFile,
  ExecutionRequest,
  ExecutionResult,
} from "@/lib/execution/types";

const DEFAULT_HARD_TIMEOUT_MS = 10_000;
const WORKER_BOOT_GUARD_MS = 30_000;

interface WorkerMessagePayload extends Partial<ExecutionResult> {
  id?: string;
  phase?: "running";
}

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

  async executeProject(params: {
    files: ExecutionFile[];
    entryFile: string;
    stdin?: string;
    timeoutMs?: number;
  }): Promise<ExecutionResult> {
    const entry = params.files.find((f) => f.path === params.entryFile);
    return this.execute({
      language: "python",
      code: entry?.content ?? "",
      files: params.files,
      entryFile: params.entryFile,
      stdin: params.stdin,
      timeoutMs: params.timeoutMs,
    });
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
      let settled = false;
      let runTimer: ReturnType<typeof setTimeout> | null = null;

      const finish = (res: ExecutionResult) => {
        if (settled) return;
        settled = true;
        if (bootTimer) clearTimeout(bootTimer);
        if (runTimer) clearTimeout(runTimer);
        worker.removeEventListener("message", onMessage);
        worker.removeEventListener("error", onError);
        resolve(res);
      };

      const triggerHardTimeout = () => {
        this.terminate();
        finish({
          stdout: "",
          stderr: `TimeoutError: La ejecución excedió el límite de ${Math.round(timeoutMs / 1000)} segundos. Revisa si existe un bucle infinito en tu código.`,
          exitCode: 124,
          durationMs: Date.now() - startedAt,
          timedOut: true,
          provider: "pyodide-worker",
        });
      };

      const bootTimer = setTimeout(() => {
        triggerHardTimeout();
      }, Math.max(WORKER_BOOT_GUARD_MS, timeoutMs));

      const onMessage = (event: MessageEvent<WorkerMessagePayload>) => {
        if (event.data?.id !== jobId) return;

        // Inicia el reloj duro de 10s exactamente cuando el código Python comienza a ejecutarse
        if (event.data.phase === "running") {
          clearTimeout(bootTimer);
          if (!runTimer) {
            runTimer = setTimeout(triggerHardTimeout, timeoutMs);
          }
          return;
        }

        finish({
          stdout: event.data.stdout ?? "",
          stderr: event.data.stderr ?? "",
          exitCode: typeof event.data.exitCode === "number" ? event.data.exitCode : 0,
          durationMs: event.data.durationMs ?? Date.now() - startedAt,
          timedOut: Boolean(event.data.timedOut),
          provider: "pyodide-worker",
        });
      };

      const onError = (err: ErrorEvent) => {
        this.terminate();
        finish({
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
        files: request.files,
        entryFile: request.entryFile,
        stdin: request.stdin ?? "",
      });
    });
  }
}
