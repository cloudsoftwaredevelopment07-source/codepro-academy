/* Dedicated Pyodide Web Worker (sin SharedArrayBuffer ni COOP/COEP) */
let pyodideReadyPromise = null;
const PYODIDE_INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/";

async function ensurePyodide() {
  if (!pyodideReadyPromise) {
    pyodideReadyPromise = (async () => {
      importScripts(`${PYODIDE_INDEX_URL}pyodide.js`);
      return await self.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
    })();
  }
  return pyodideReadyPromise;
}

self.onmessage = async (event) => {
  const { id, code, stdin } = event.data || {};
  const startedAt = Date.now();
  try {
    const pyodide = await ensurePyodide();
    const lines = typeof stdin === "string" && stdin.length > 0 ? stdin.split(/\r?\n/) : [];

    let stdoutBuffer = "";
    let stderrBuffer = "";

    pyodide.setStdout({
      batched: (chunk) => {
        stdoutBuffer += `${chunk}\n`;
      },
    });
    pyodide.setStderr({
      batched: (chunk) => {
        stderrBuffer += `${chunk}\n`;
      },
    });

    pyodide.globals.set("__codepro_stdin_lines__", pyodide.toPy(lines));
    pyodide.globals.set("__codepro_user_code__", String(code ?? ""));

    const runnerScript = `
import builtins
import sys
import traceback

_lines = list(__codepro_stdin_lines__)
_idx = 0

def _codepro_input(prompt=""):
    global _idx
    if prompt:
        sys.stdout.write(str(prompt))
    if _idx < len(_lines):
        val = _lines[_idx]
        _idx += 1
        return val
    return ""

builtins.input = _codepro_input
_ns = {"__name__": "__main__"}
_exit_code = 0
_err = ""
try:
    exec(compile(__codepro_user_code__, "main.py", "exec"), _ns)
except SystemExit as e:
    _exit_code = int(e.code) if isinstance(e.code, int) else 1
except Exception:
    _exit_code = 1
    _err = traceback.format_exc()
(_exit_code, _err)
`;

    const resultProxy = await pyodide.runPythonAsync(runnerScript);
    const result = resultProxy.toJs();
    resultProxy.destroy();

    const exitCode = Number(result[0] ?? 0);
    const traceErr = String(result[1] ?? "");

    self.postMessage({
      id,
      stdout: stdoutBuffer.trimEnd(),
      stderr: (stderrBuffer + traceErr).trim(),
      exitCode,
      durationMs: Date.now() - startedAt,
      timedOut: false,
      provider: "pyodide-worker",
    });
  } catch (err) {
    self.postMessage({
      id,
      stdout: "",
      stderr: err instanceof Error ? err.message : String(err),
      exitCode: 1,
      durationMs: Date.now() - startedAt,
      timedOut: false,
      provider: "pyodide-worker",
    });
  }
};
