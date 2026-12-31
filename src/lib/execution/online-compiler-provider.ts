import { getOnlineCompilerApiKey } from "@/lib/env";
import { translateMany } from "@/lib/errors/translator";
import type {
  CodeExecutionProvider,
  ExecuteRequest,
  ExecuteResponse,
  ExecutionLanguage,
  TestSuiteRequest,
  TestSuiteResponse,
} from "@/lib/execution/types";

const COMPILERS: Record<ExecutionLanguage, string> = {
  python: "python-3.14",
  java: "openjdk-25",
  csharp: "dotnet-csharp-10",
};

const TEST_COMPILERS: Record<ExecutionLanguage, string> = {
  python: "python-3.14-tests",
  java: "openjdk-25-tests",
  csharp: "dotnet-csharp-10-tests",
};

const PRESETS = {
  pytest: "pytest",
  junit5: "junit",
  xunit: "xunit",
} as const;

function missingKeyResponse(): ExecuteResponse {
  return {
    stdout: "",
    stderr:
      "El laboratorio remoto aún no está configurado. Falta ONLINECOMPILER_API_KEY. Python sigue disponible en el navegador con Pyodide.",
    compileOutput: "",
    exitCode: 503,
    durationMs: 0,
    diagnostics: [],
    provider: "onlinecompiler-unconfigured",
  };
}

export class OnlineCompilerProvider implements CodeExecutionProvider {
  async runExploratory(request: ExecuteRequest): Promise<ExecuteResponse> {
    const apiKey = getOnlineCompilerApiKey();
    if (!apiKey) {
      return missingKeyResponse();
    }

    const started = Date.now();
    const response = await fetch("https://api.onlinecompiler.io/api/run-code-sync/", {
      method: "POST",
      headers: {
        Authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        compiler: COMPILERS[request.language],
        code: request.code,
        input: request.stdin ?? "",
        time_limit: 10,
        files: request.files?.map((file) => ({
          name: file.name,
          content: file.content,
        })),
      }),
    });

    if (!response.ok) {
      return {
        stdout: "",
        stderr: "El servicio de ejecución remota no respondió correctamente.",
        compileOutput: "",
        exitCode: response.status,
        durationMs: Date.now() - started,
        diagnostics: [],
        provider: "onlinecompiler",
      };
    }

    const payload: unknown = await response.json();
    const data = payload as {
      output?: string;
      error?: string;
      exit_code?: number;
    };
    const stderr = data.error ?? "";
    return {
      stdout: data.output ?? "",
      stderr,
      compileOutput: stderr,
      exitCode: data.exit_code ?? 1,
      durationMs: Date.now() - started,
      diagnostics: translateMany(stderr),
      provider: "onlinecompiler",
    };
  }

  async runTestSuite(request: TestSuiteRequest): Promise<TestSuiteResponse> {
    const apiKey = getOnlineCompilerApiKey();
    if (!apiKey) {
      return {
        reportPresent: false,
        prematureExit: false,
        tests: [],
        compileOutput: "",
        stdout: "",
        stderr: "Falta ONLINECOMPILER_API_KEY para calificar entregas remotas.",
        exitCode: 503,
        durationMs: 0,
      };
    }

    const started = Date.now();
    const response = await fetch("https://api.onlinecompiler.io/api/run-tests/", {
      method: "POST",
      headers: {
        Authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        compiler: TEST_COMPILERS[request.language],
        suite: { preset: PRESETS[request.framework] },
        files: request.files,
        time_limit: 20,
      }),
    });

    const payload: unknown = await response.json();
    const data = payload as {
      verdict?: string;
      tests?: Array<{ name?: string; status?: string; message?: string | null }>;
      run?: { exit_code?: number; output?: string; error?: string };
    };

    const tests = (data.tests ?? []).map((item) => {
      const status: "passed" | "failed" | "error" | "skipped" =
        item.status === "passed" || item.status === "failed" || item.status === "skipped"
          ? item.status
          : "error";
      return {
        name: item.name ?? "sin_nombre",
        status,
        message: item.message ?? null,
      };
    });

    return {
      reportPresent: data.verdict !== "no_report" && tests.length > 0,
      prematureExit: data.verdict === "no_report",
      tests,
      compileOutput: data.run?.error ?? "",
      stdout: data.run?.output ?? "",
      stderr: data.run?.error ?? "",
      exitCode: data.run?.exit_code ?? 1,
      durationMs: Date.now() - started,
    };
  }

  async healthCheck() {
    const apiKey = getOnlineCompilerApiKey();
    if (!apiKey) {
      return { ok: false, detail: "missing_env" };
    }
    return { ok: true, detail: "configured" };
  }
}

let provider: OnlineCompilerProvider | null = null;

export function getOnlineCompilerProvider(): OnlineCompilerProvider {
  if (!provider) {
    provider = new OnlineCompilerProvider();
  }
  return provider;
}
