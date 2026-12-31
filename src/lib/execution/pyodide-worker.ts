/// <reference lib="webworker" />

type PyodideInterface = {
  setStdout: (options: { batched: (text: string) => void }) => void;
  setStderr: (options: { batched: (text: string) => void }) => void;
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: { set: (name: string, value: unknown) => void };
};

let pyodidePromise: Promise<PyodideInterface> | null = null;

async function getPyodide() {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const importer = new Function("url", "return import(url)") as (
        url: string,
      ) => Promise<{
        loadPyodide: (options: { indexURL: string }) => Promise<PyodideInterface>;
      }>;
      const pyodideModule = await importer(
        "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/pyodide.mjs",
      );
      return pyodideModule.loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/",
      });
    })();
  }
  return pyodidePromise;
}

self.onmessage = async (event: MessageEvent<{ code: string; stdin: string }>) => {
  let stdout = "";
  let stderr = "";
  try {
    const pyodide = await getPyodide();
    pyodide.setStdout({
      batched: (text) => {
        stdout += `${text}\n`;
      },
    });
    pyodide.setStderr({
      batched: (text) => {
        stderr += `${text}\n`;
      },
    });
    const lines = event.data.stdin.split("\n");
    pyodide.globals.set("__codepro_stdin", lines);
    await pyodide.runPythonAsync(`
import builtins
_codepro_lines = list(__codepro_stdin)
def _codepro_input(prompt=""):
    if prompt:
        print(prompt, end="")
    if not _codepro_lines:
        raise EOFError("No hay más datos de entrada")
    return _codepro_lines.pop(0)
builtins.input = _codepro_input
`);
    await pyodide.runPythonAsync(event.data.code);
    self.postMessage({ stdout, stderr, timedOut: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    self.postMessage({ stdout, stderr: `${stderr}${message}`, timedOut: false });
  }
};
