/* Worker de Pyodide para ejecución exploratoria de Python en el navegador. */
let pyodidePromise = null;

async function getPyodide() {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const pyodideModule = await import("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/pyodide.mjs");
      return pyodideModule.loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/",
      });
    })();
  }
  return pyodidePromise;
}

self.onmessage = async (event) => {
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
    const lines = String(event.data.stdin ?? "").split("\n");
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
