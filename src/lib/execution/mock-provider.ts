import type {
  CodeExecutionProvider,
  ExecuteRequest,
  ExecuteResponse,
  TestSuiteRequest,
  TestSuiteResponse,
} from "@/lib/execution/types";
import { translateMany } from "@/lib/errors/translator";

export class MockExecutionProvider implements CodeExecutionProvider {
  constructor(
    private readonly scripted: {
      exploratory?: Partial<ExecuteResponse>;
      suite?: Partial<TestSuiteResponse>;
    } = {},
  ) {}

  async runExploratory(request: ExecuteRequest): Promise<ExecuteResponse> {
    const stderr = this.scripted.exploratory?.stderr ?? "";
    return {
      stdout: this.scripted.exploratory?.stdout ?? `mock:${request.language}:${request.code.length}`,
      stderr,
      compileOutput: this.scripted.exploratory?.compileOutput ?? "",
      exitCode: this.scripted.exploratory?.exitCode ?? 0,
      durationMs: this.scripted.exploratory?.durationMs ?? 12,
      diagnostics: translateMany(stderr),
      provider: "mock",
    };
  }

  async runTestSuite(request: TestSuiteRequest): Promise<TestSuiteResponse> {
    if (this.scripted.suite) {
      return {
        reportPresent: this.scripted.suite.reportPresent ?? true,
        prematureExit: this.scripted.suite.prematureExit ?? false,
        tests: this.scripted.suite.tests ?? [],
        compileOutput: this.scripted.suite.compileOutput ?? "",
        stdout: this.scripted.suite.stdout ?? "",
        stderr: this.scripted.suite.stderr ?? "",
        exitCode: this.scripted.suite.exitCode ?? 0,
        durationMs: this.scripted.suite.durationMs ?? 20,
      };
    }

    return {
      reportPresent: true,
      prematureExit: false,
      tests: Array.from({ length: request.expectedTestCount }, (_, index) => ({
        name: `caso_${index + 1}`,
        status: "passed" as const,
        message: null,
      })),
      compileOutput: "",
      stdout: "",
      stderr: "",
      exitCode: 0,
      durationMs: 20,
    };
  }

  async healthCheck() {
    return { ok: true, detail: "mock" };
  }
}
