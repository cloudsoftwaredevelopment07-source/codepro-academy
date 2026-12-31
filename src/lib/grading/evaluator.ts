import type { TestSuiteResponse } from "@/lib/execution/types";

export type GradeVerdict = "passed" | "failed" | "error" | "timeout" | "cheat_detected";

export type GradeResult = {
  verdict: GradeVerdict;
  score: number;
  publicResults: Array<{ name: string; status: string; message: string | null }>;
  hiddenPassedCount: number;
  hiddenTotalCount: number;
  hiddenSummary: string;
};

const PREMATURE = [/sys\.exit\s*\(/, /os\._exit\s*\(/, /System\.exit\s*\(/, /Environment\.Exit\s*\(/];

export function looksLikePrematureExit(source: string): boolean {
  return PREMATURE.some((pattern) => pattern.test(source));
}

export function evaluateSubmission(options: {
  report: TestSuiteResponse;
  expectedPublic: string[];
  expectedHidden: string[];
  source: string;
  passThreshold: number;
  maxScore: number;
}): GradeResult {
  const expectedTotal = options.expectedPublic.length + options.expectedHidden.length;
  const premature = options.report.prematureExit || looksLikePrematureExit(options.source);

  if (!options.report.reportPresent || options.report.tests.length !== expectedTotal || premature) {
    return {
      verdict: "cheat_detected",
      score: 0,
      publicResults: [],
      hiddenPassedCount: 0,
      hiddenTotalCount: options.expectedHidden.length,
      hiddenSummary: `${0} de ${options.expectedHidden.length} pruebas ocultas aprobadas`,
    };
  }

  const byName = new Map(options.report.tests.map((item) => [item.name, item]));
  const publicResults = options.expectedPublic.map((name) => {
    const found = byName.get(name);
    return {
      name,
      status: found?.status ?? "error",
      message: found?.message ?? null,
    };
  });

  const hiddenPassedCount = options.expectedHidden.filter(
    (name) => byName.get(name)?.status === "passed",
  ).length;
  const publicPassed = publicResults.filter((item) => item.status === "passed").length;
  const passed = publicPassed + hiddenPassedCount;
  const score = Math.round((passed / expectedTotal) * options.maxScore);
  const verdict: GradeVerdict = score >= options.passThreshold ? "passed" : "failed";

  return {
    verdict,
    score,
    publicResults,
    hiddenPassedCount,
    hiddenTotalCount: options.expectedHidden.length,
    hiddenSummary: `${hiddenPassedCount} de ${options.expectedHidden.length} pruebas ocultas aprobadas`,
  };
}

export function filterHiddenFromClient<T extends { isHidden: boolean }>(tests: T[]): T[] {
  return tests.filter((test) => !test.isHidden);
}
