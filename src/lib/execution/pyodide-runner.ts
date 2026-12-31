export type PyodideRunResult = {
  stdout: string;
  stderr: string;
  timedOut: boolean;
};

type WorkerLike = {
  postMessage: (message: unknown) => void;
  terminate: () => void;
  onmessage: ((event: MessageEvent<PyodideRunResult>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
};

export function runWithTimeout(
  worker: WorkerLike,
  payload: { code: string; stdin: string },
  timeoutMs = 10_000,
): Promise<PyodideRunResult> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({
        stdout: "",
        stderr: "El programa superó el tiempo máximo de 10 segundos y se detuvo.",
        timedOut: true,
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      clearTimeout(timer);
      resolve(event.data);
    };
    worker.onerror = () => {
      clearTimeout(timer);
      resolve({
        stdout: "",
        stderr: "El motor de Python en el navegador encontró un error interno.",
        timedOut: false,
      });
    };
    worker.postMessage(payload);
  });
}

export function createPyodideWorker(): Worker {
  return new Worker(new URL("./pyodide-worker.ts", import.meta.url), { type: "module" });
}
