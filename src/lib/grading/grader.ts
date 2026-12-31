import { randomBytes } from "node:crypto";
import { LESSONS_BY_SLUG } from "@/content";
import type { ExerciseTestCase, Language } from "@/content/schemas";
import { OnlineCompilerProvider } from "@/lib/execution/online-compiler-provider";
import {
  inspectSourceForCheating,
  validateStructuredReport,
} from "@/lib/grading/anti-cheat";
import { createAdminClient } from "@/lib/supabase/admin";

export interface PublicTestResult {
  id: string;
  name: string;
  description: string;
  passed: boolean;
  message: string;
}

export interface GradeOutcome {
  status: "passed" | "failed" | "error" | "timeout" | "cheat_detected";
  publicResults: PublicTestResult[];
  hiddenSummary: {
    passed: number;
    total: number;
  };
  stdout: string;
  stderr: string;
  durationMs: number;
  cheatReason?: string;
}

async function loadTestCasesServerOnly(
  lessonSlug: string,
  exerciseSlug: string,
): Promise<ExerciseTestCase[]> {
  // 1. Intenta cargar pruebas (incluyendo is_hidden = true) con SUPABASE_SECRET_KEY
  const admin = createAdminClient();
  if (admin) {
    try {
      const { data: ex } = await admin
        .from("exercises")
        .select("id")
        .eq("slug", exerciseSlug)
        .maybeSingle();

      if (ex?.id) {
        const { data: rows } = await admin
          .from("exercise_test_cases")
          .select(
            "code_id, name, description, input_stdin, expected_stdout_contains, expected_stdout_exact, assertion_code, is_hidden",
          )
          .eq("exercise_id", ex.id)
          .order("sort_order", { ascending: true });

        if (rows && rows.length > 0) {
          return rows.map((row) => ({
            id: String(row.code_id),
            name: String(row.name),
            description: String(row.description),
            inputStdin: String(row.input_stdin ?? ""),
            expectedStdoutContains: row.expected_stdout_contains
              ? String(row.expected_stdout_contains)
              : undefined,
            expectedStdoutExact: row.expected_stdout_exact
              ? String(row.expected_stdout_exact)
              : undefined,
            pythonAssertion: row.assertion_code ? String(row.assertion_code) : undefined,
            isHidden: Boolean(row.is_hidden),
          }));
        }
      }
    } catch {
      // Fallback limpio al catálogo del servidor si 0003 aún no fue migrada.
    }
  }

  // 2. Fallback servidor-únicamente desde src/content/ (nunca enviado con hidden al cliente)
  const lesson = LESSONS_BY_SLUG[lessonSlug];
  return lesson?.exercise.testCases ?? [];
}

function buildPythonHarness(
  studentCode: string,
  testCases: ExerciseTestCase[],
  sentinel: string,
): string {
  const serialized = JSON.stringify(
    testCases.map((tc) => ({
      id: tc.id,
      isHidden: tc.isHidden,
      expectedContains: tc.expectedStdoutContains ?? null,
      expectedExact: tc.expectedStdoutExact ?? null,
      assertion: tc.pythonAssertion ?? null,
    })),
  );

  return `
import io, json, sys, traceback
from contextlib import redirect_stdout

_student_code = ${JSON.stringify(studentCode)}
_cases = json.loads(${JSON.stringify(serialized)})
_ns = {"__name__": "__main__"}
_stdout_buf = io.StringIO()

class _SimpleRaises:
    def __init__(self, exc_type):
        self.exc_type = exc_type
    def __enter__(self):
        return self
    def __exit__(self, exc_type, exc_val, tb):
        if exc_type is None:
            raise AssertionError(f"Se esperaba {self.exc_type.__name__} pero no se lanzó ninguna excepción.")
        return issubclass(exc_type, self.exc_type)

class _MiniPytest:
    raises = staticmethod(_SimpleRaises)

sys.modules.setdefault("pytest", _MiniPytest)

_compile_err = ""
try:
    with redirect_stdout(_stdout_buf):
        exec(compile(_student_code, "student.py", "exec"), _ns)
except Exception:
    _compile_err = traceback.format_exc()

_captured = _stdout_buf.getvalue().strip()
_results = []

for _tc in _cases:
    if _compile_err:
        _results.append({"id": _tc["id"], "passed": False, "message": "Error al ejecutar el código base."})
        continue
    _ok = True
    _msg = "Prueba aprobada."
    try:
        if _tc["expectedExact"] is not None and _captured != _tc["expectedExact"].strip():
            _ok = False
            _msg = "La salida exacta no coincide con lo esperado."
        if _ok and _tc["expectedContains"] is not None and _tc["expectedContains"] not in _captured:
            _ok = False
            _msg = f"La salida no incluye el texto esperado ({_tc['expectedContains']})."
        if _ok and _tc["assertion"]:
            exec(compile(_tc["assertion"], "test_case.py", "exec"), _ns)
    except AssertionError as ae:
        _ok = False
        _msg = str(ae) or "La aserción no coincidió con el resultado esperado."
    except Exception as exc:
        _ok = False
        _msg = f"{type(exc).__name__}: {exc}"
    _results.append({"id": _tc["id"], "passed": _ok, "message": _msg})

print(${JSON.stringify(sentinel)} + json.dumps({"stdout": _captured, "stderr": _compile_err, "results": _results}))
`;
}

export async function gradeSubmission(params: {
  lessonSlug: string;
  exerciseSlug: string;
  language: Language;
  code: string;
  stdin?: string;
}): Promise<GradeOutcome> {
  const startedAt = Date.now();
  const cheatCheck = inspectSourceForCheating(params.code, params.language);
  if (cheatCheck.flagged) {
    return {
      status: "cheat_detected",
      publicResults: [],
      hiddenSummary: { passed: 0, total: 0 },
      stdout: "",
      stderr: cheatCheck.message ?? "Intento bloqueado por integridad académica.",
      durationMs: Date.now() - startedAt,
      cheatReason: cheatCheck.reasonCode ?? "cheat_detected",
    };
  }

  const testCases = await loadTestCasesServerOnly(params.lessonSlug, params.exerciseSlug);
  const publicCases = testCases.filter((tc) => !tc.isHidden);
  const hiddenCases = testCases.filter((tc) => tc.isHidden);

  const compiler = new OnlineCompilerProvider();
  const sentinel = `__CODEPRO_REPORT_${randomBytes(6).toString("hex")}__:`;

  if (params.language === "python" && compiler.isConfigured()) {
    const harness = buildPythonHarness(params.code, testCases, sentinel);
    const execResult = await compiler.execute({
      language: "python",
      code: harness,
      stdin: params.stdin ?? "",
      timeoutMs: 12_000,
    });

    if (execResult.timedOut) {
      return {
        status: "timeout",
        publicResults: [],
        hiddenSummary: { passed: 0, total: hiddenCases.length },
        stdout: execResult.stdout,
        stderr: execResult.stderr,
        durationMs: execResult.durationMs,
      };
    }

    const reportCheck = validateStructuredReport(execResult.stdout, sentinel);
    if (!reportCheck.ok) {
      return {
        status: "cheat_detected",
        publicResults: [],
        hiddenSummary: { passed: 0, total: hiddenCases.length },
        stdout: "",
        stderr: reportCheck.verdict.message ?? "No se recibió el reporte estructurado.",
        durationMs: execResult.durationMs,
        cheatReason: reportCheck.verdict.reasonCode ?? "no_report",
      };
    }

    const parsed = JSON.parse(reportCheck.payloadJson) as {
      stdout: string;
      stderr: string;
      results: { id: string; passed: boolean; message: string }[];
    };
    const byId = new Map(parsed.results.map((r) => [r.id, r]));

    const publicResults: PublicTestResult[] = publicCases.map((tc) => {
      const hit = byId.get(tc.id);
      return {
        id: tc.id,
        name: tc.name,
        description: tc.description,
        passed: Boolean(hit?.passed),
        message: hit?.message ?? "No evaluado.",
      };
    });

    const hiddenPassed = hiddenCases.filter((tc) => byId.get(tc.id)?.passed).length;
    const allPassed =
      publicResults.every((r) => r.passed) && hiddenPassed === hiddenCases.length;

    return {
      status: parsed.stderr ? "error" : allPassed ? "passed" : "failed",
      publicResults,
      hiddenSummary: { passed: hiddenPassed, total: hiddenCases.length },
      stdout: parsed.stdout,
      stderr: parsed.stderr,
      durationMs: execResult.durationMs,
    };
  }

  // Java 25 / C# 14 / Python cuando el compilador remoto está configurado o en degradación controlada
  if (compiler.isConfigured()) {
    const execResult = await compiler.execute({
      language: params.language,
      code: params.code,
      stdin: params.stdin ?? "",
      timeoutMs: 12_000,
    });

    if (execResult.timedOut) {
      return {
        status: "timeout",
        publicResults: [],
        hiddenSummary: { passed: 0, total: hiddenCases.length },
        stdout: execResult.stdout,
        stderr: execResult.stderr,
        durationMs: execResult.durationMs,
      };
    }

    if (execResult.exitCode !== 0 && execResult.stderr) {
      return {
        status: "error",
        publicResults: publicCases.map((tc) => ({
          id: tc.id,
          name: tc.name,
          description: tc.description,
          passed: false,
          message: "Error de compilación o ejecución.",
        })),
        hiddenSummary: { passed: 0, total: hiddenCases.length },
        stdout: execResult.stdout,
        stderr: execResult.stderr,
        durationMs: execResult.durationMs,
      };
    }

    const evaluateOutput = (tc: ExerciseTestCase): boolean => {
      if (tc.expectedStdoutExact) {
        return execResult.stdout.trim() === tc.expectedStdoutExact.trim();
      }
      if (tc.expectedStdoutContains) {
        return execResult.stdout.includes(tc.expectedStdoutContains);
      }
      return execResult.exitCode === 0;
    };

    const publicResults: PublicTestResult[] = publicCases.map((tc) => {
      const ok = evaluateOutput(tc);
      return {
        id: tc.id,
        name: tc.name,
        description: tc.description,
        passed: ok,
        message: ok
          ? "Salida verificada correctamente."
          : "La salida del programa no coincide con el resultado esperado.",
      };
    });

    const hiddenPassed = hiddenCases.filter(evaluateOutput).length;
    const allPassed =
      publicResults.every((r) => r.passed) && hiddenPassed === hiddenCases.length;

    return {
      status: allPassed ? "passed" : "failed",
      publicResults,
      hiddenSummary: { passed: hiddenPassed, total: hiddenCases.length },
      stdout: execResult.stdout,
      stderr: execResult.stderr,
      durationMs: execResult.durationMs,
    };
  }

  // Degradación controlada cuando ONLINECOMPILER_API_KEY no está configurada en el entorno
  return {
    status: "error",
    publicResults: publicCases.map((tc) => ({
      id: tc.id,
      name: tc.name,
      description: tc.description,
      passed: false,
      message: "Pendiente configurar ONLINECOMPILER_API_KEY para ejecutar la suite remota.",
    })),
    hiddenSummary: { passed: 0, total: hiddenCases.length },
    stdout: "",
    stderr:
      "El calificador remoto requiere configurar ONLINECOMPILER_API_KEY en el servidor. Mientras tanto puedes ejecutar Python directamente en el navegador con el botón Ejecutar.",
    durationMs: Date.now() - startedAt,
  };
}
