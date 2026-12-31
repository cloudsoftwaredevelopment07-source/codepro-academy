/* Dedicated Pyodide Web Worker (sin SharedArrayBuffer ni COOP/COEP)
 * Soporta tanto ejecución de archivo único (`code`) como proyectos multi-archivo (`files` + `entryFile`)
 * montados en un directorio virtual limpio `/workspace` mediante `pyodide.FS`.
 */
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

function removeTree(FS, targetPath) {
  let stat;
  try {
    stat = FS.stat(targetPath);
  } catch {
    return;
  }
  if (FS.isDir(stat.mode)) {
    const entries = FS.readdir(targetPath);
    for (const entry of entries) {
      if (entry === "." || entry === "..") continue;
      removeTree(FS, `${targetPath}/${entry}`);
    }
    FS.rmdir(targetPath);
  } else {
    FS.unlink(targetPath);
  }
}

function sanitizeRelativePath(rawPath) {
  const clean = String(rawPath ?? "").trim().replace(/^\/+/, "");
  if (!clean || clean.includes("..") || clean.includes("\\") || clean.includes("\0")) {
    throw new Error(`Ruta de archivo inválida en el workspace: "${rawPath}"`);
  }
  return clean;
}

function mountWorkspaceFiles(pyodide, files) {
  const FS = pyodide.FS;
  const root = "/workspace";
  removeTree(FS, root);
  FS.mkdirTree(root);

  for (const item of files) {
    const rel = sanitizeRelativePath(item.path);
    const fullPath = `${root}/${rel}`;
    const lastSlash = fullPath.lastIndexOf("/");
    if (lastSlash > root.length) {
      FS.mkdirTree(fullPath.slice(0, lastSlash));
    }
    FS.writeFile(fullPath, String(item.content ?? ""), { encoding: "utf8" });
  }
}

self.onmessage = async (event) => {
  const { id, code, files, entryFile, stdin } = event.data || {};
  try {
    const pyodide = await ensurePyodide();
    const startedAt = Date.now();
    // Señaliza al hilo principal que Pyodide ya cargó para iniciar el timeout duro de ejecución
    self.postMessage({ id, phase: "running" });

    const lines = typeof stdin === "string" && stdin.length > 0 ? stdin.split(/\r?\n/) : [];
    const isMultiFile = Array.isArray(files) && files.length > 0;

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

    let targetFile = "main.py";
    let userCode = String(code ?? "");

    if (isMultiFile) {
      mountWorkspaceFiles(pyodide, files);
      const safeEntry = sanitizeRelativePath(entryFile || files[0].path);
      targetFile = safeEntry;
      const entryObj = files.find((f) => sanitizeRelativePath(f.path) === safeEntry);
      userCode = entryObj ? String(entryObj.content ?? "") : String(code ?? "");
    }

    pyodide.globals.set("__codepro_stdin_lines__", pyodide.toPy(lines));
    pyodide.globals.set("__codepro_user_code__", userCode);
    pyodide.globals.set("__codepro_entry_file__", targetFile);
    pyodide.globals.set("__codepro_is_multifile__", isMultiFile);

    const runnerScript = `
import builtins
import importlib
import os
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

if __codepro_is_multifile__:
    _ws = "/workspace"
    os.chdir(_ws)
    if _ws in sys.path:
        sys.path.remove(_ws)
    sys.path.insert(0, _ws)
    for _mod_name, _mod in list(sys.modules.items()):
        _mod_file = getattr(_mod, "__file__", None) or ""
        if isinstance(_mod_file, str) and _mod_file.startswith(_ws):
            del sys.modules[_mod_name]
    importlib.invalidate_caches()

_ns = {"__name__": "__main__", "__file__": __codepro_entry_file__}
_exit_code = 0
_err = ""
try:
    exec(compile(__codepro_user_code__, __codepro_entry_file__, "exec"), _ns)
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
      durationMs: 0,
      timedOut: false,
      provider: "pyodide-worker",
    });
  }
};
