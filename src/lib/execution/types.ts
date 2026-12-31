import type { Language } from "@/content/schemas";

export interface ExecutionFile {
  path: string;
  content: string;
}

export interface ExecutionRequest {
  language: Language;
  code: string;
  files?: ExecutionFile[];
  entryFile?: string;
  stdin?: string;
  timeoutMs?: number;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  timedOut: boolean;
  provider: "pyodide-worker" | "online-compiler" | "local-fallback";
  unavailableReason?: string;
}

export interface CodeExecutionProvider {
  readonly name: string;
  supports(language: Language): boolean;
  execute(request: ExecutionRequest): Promise<ExecutionResult>;
}
