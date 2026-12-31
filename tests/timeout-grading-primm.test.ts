import { describe, expect, it } from "vitest";
import { runWithTimeout } from "@/lib/execution/pyodide-runner";
import { evaluateSubmission, filterHiddenFromClient } from "@/lib/grading/evaluator";
import { canRunAfterPredict } from "@/lib/primm/gate";
import { getExercises } from "@/lib/content/repository";

describe("timeout del runner", () => {
  it("corta un worker que no responde", async () => {
    const worker = {
      postMessage() {},
      terminate() {},
      onmessage: null,
      onerror: null,
    };
    const result = await runWithTimeout(worker, { code: "while True: pass", stdin: "" }, 30);
    expect(result.timedOut).toBe(true);
  });
});

describe("calificador", () => {
  it("oculta pruebas privadas en el filtro de cliente", () => {
    const visible = filterHiddenFromClient([
      { name: "publica", isHidden: false },
      { name: "oculta", isHidden: true },
    ]);
    expect(visible).toEqual([{ name: "publica", isHidden: false }]);
  });

  it("marca cheat_detected ante sys.exit y no_report", () => {
    const cheat = evaluateSubmission({
      report: {
        reportPresent: false,
        prematureExit: true,
        tests: [],
        compileOutput: "",
        stdout: "",
        stderr: "",
        exitCode: 0,
        durationMs: 1,
      },
      expectedPublic: ["a"],
      expectedHidden: ["b"],
      source: "import sys\nsys.exit(0)",
      passThreshold: 70,
      maxScore: 100,
    });
    expect(cheat.verdict).toBe("cheat_detected");
    expect(cheat.score).toBe(0);
  });

  it("detecta System.exit y Environment.Exit", () => {
    const java = evaluateSubmission({
      report: {
        reportPresent: true,
        prematureExit: false,
        tests: [{ name: "a", status: "passed", message: null }],
        compileOutput: "",
        stdout: "",
        stderr: "",
        exitCode: 0,
        durationMs: 1,
      },
      expectedPublic: ["a"],
      expectedHidden: [],
      source: "System.exit(0);",
      passThreshold: 70,
      maxScore: 100,
    });
    const csharp = evaluateSubmission({
      report: {
        reportPresent: true,
        prematureExit: false,
        tests: [{ name: "a", status: "passed", message: null }],
        compileOutput: "",
        stdout: "",
        stderr: "",
        exitCode: 0,
        durationMs: 1,
      },
      expectedPublic: ["a"],
      expectedHidden: [],
      source: "Environment.Exit(0);",
      passThreshold: 70,
      maxScore: 100,
    });
    expect(java.verdict).toBe("cheat_detected");
    expect(csharp.verdict).toBe("cheat_detected");
  });
});

describe("PRIMM", () => {
  it("bloquea Run hasta que exista predicción", () => {
    expect(canRunAfterPredict("")).toBe(false);
    expect(canRunAfterPredict("creo que imprime 8")).toBe(true);
  });
});

describe("semilla de ejercicios", () => {
  it("incluye pytest, JUnit 5 y xUnit", () => {
    const frameworks = getExercises().items.map((item) => item.testFramework);
    expect(frameworks).toContain("pytest");
    expect(frameworks).toContain("junit5");
    expect(frameworks).toContain("xunit");
  });
});
