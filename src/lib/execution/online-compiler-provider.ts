import type { Language } from "@/content/schemas";
import { getOnlineCompilerApiKey } from "@/lib/env";
import type {
  CodeExecutionProvider,
  ExecutionRequest,
  ExecutionResult,
} from "@/lib/execution/types";

const COMPILER_IDS: Record<Language, string> = {
  python: "python-3.14",
  java: "openjdk-25",
  csharp: "dotnet-10",
};

const COMPILER_ENDPOINT = "https://api.onlinecompiler.io/api/run-code-sync/";

interface OnlineCompilerPayload {
  output?: string;
  error?: string;
  status?: string;
  exit_code?: number;
}

export class OnlineCompilerProvider implements CodeExecutionProvider {
  readonly name = "online-compiler";

  supports(language: Language): boolean {
    return language === "python" || language === "java" || language === "csharp";
  }

  isConfigured(): boolean {
    return Boolean(getOnlineCompilerApiKey());
  }

  async execute(request: ExecutionRequest): Promise<ExecutionResult> {
    const apiKey = getOnlineCompilerApiKey();
    const startedAt = Date.now();

    if (!apiKey) {
      return {
        stdout: "",
        stderr:
          "El motor remoto para Java 25 / C# 14 no está configurado todavía (falta ONLINECOMPILER_API_KEY en el servidor).",
        exitCode: 503,
        durationMs: 0,
        timedOut: false,
        provider: "online-compiler",
        unavailableReason: "ONLINECOMPILER_API_KEY_MISSING",
      };
    }

    const controller = new AbortController();
    const timeoutMs = request.timeoutMs ?? 12_000;
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(COMPILER_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: apiKey,
        },
        body: JSON.stringify({
          compiler: COMPILER_IDS[request.language],
          code: request.code,
          input: request.stdin ?? "",
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        return {
          stdout: "",
          stderr: `El compilador remoto respondió HTTP ${response.status}. ${text.slice(0, 240)}`.trim(),
          exitCode: response.status,
          durationMs: Date.now() - startedAt,
          timedOut: false,
          provider: "online-compiler",
        };
      }

      const data = (await response.json()) as OnlineCompilerPayload;
      const exitCode =
        typeof data.exit_code === "number"
          ? data.exit_code
          : data.error && data.error.trim().length > 0
            ? 1
            : 0;

      return {
        stdout: (data.output ?? "").trimEnd(),
        stderr: (data.error ?? "").trim(),
        exitCode,
        durationMs: Date.now() - startedAt,
        timedOut: data.status === "timeout",
        provider: "online-compiler",
      };
    } catch (err) {
      const aborted = err instanceof Error && err.name === "AbortError";
      return {
        stdout: "",
        stderr: aborted
          ? "TimeoutError: La compilación o ejecución remota superó el límite de tiempo."
          : "No pudimos conectar con el servicio de compilación remoto en este momento.",
        exitCode: aborted ? 124 : 503,
        durationMs: Date.now() - startedAt,
        timedOut: aborted,
        provider: "online-compiler",
      };
    } finally {
      clearTimeout(timer);
    }
  }
}
