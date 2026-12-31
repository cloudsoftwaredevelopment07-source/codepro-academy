import { describe, expect, it } from "vitest";
import { GLOSSARY_BY_SLUG } from "@/content";
import { ERROR_RULES, extractErrorLine, translateError } from "@/lib/errors/translator";
import {
  inspectSourceForCheating,
  validateStructuredReport,
} from "@/lib/grading/anti-cheat";
import { gradeSubmission } from "@/lib/grading/grader";
import { checkRateLimit } from "@/lib/rate-limit";

describe("H4 — Traductor pedagógico (>= 45 reglas), motor antitrampas y rate limit", () => {
  it("contiene al menos 45 reglas verificadas y todas apuntan a términos reales del glosario", () => {
    expect(ERROR_RULES.length).toBeGreaterThanOrEqual(45);
    const ids = new Set(ERROR_RULES.map((r) => r.id));
    expect(ids.size).toBe(ERROR_RULES.length);

    for (const rule of ERROR_RULES) {
      expect(GLOSSARY_BY_SLUG[rule.glossarySlug]).toBeDefined();
    }
  });

  it("traduce errores de Python 3.14, Java 25 y C# 14 extrayendo el número de línea", () => {
    const py = translateError(
      'File "main.py", line 7, in <module>\nZeroDivisionError: division by zero',
      "python",
    );
    expect(py?.ruleId).toBe("py-zero-division");
    expect(py?.line).toBe(7);

    const java = translateError(
      "Main.java:12: error: ';' expected\n  IO.println(x)",
      "java",
    );
    expect(java?.ruleId).toBe("java-semicolon");
    expect(java?.line).toBe(12);

    const cs = translateError(
      "Program.cs(5,18): error CS1061: 'List<int>' does not contain a definition for 'length'",
      "csharp",
    );
    expect(cs?.ruleId).toBe("cs-missing-member");
    expect(cs?.line).toBe(5);
    expect(extractErrorLine("Program.cs(5,18): error CS1002", "csharp")).toBe(5);
  });

  it("detecta intentos de trampa con sys.exit, System.exit, Environment.Exit y no_report", async () => {
    expect(inspectSourceForCheating("import sys\nsys.exit(0)", "python").flagged).toBe(true);
    expect(inspectSourceForCheating("void main() { System.exit(0); }", "java").flagged).toBe(true);
    expect(inspectSourceForCheating("Environment.Exit(0);", "csharp").flagged).toBe(true);
    expect(inspectSourceForCheating("print('ok')", "python").flagged).toBe(false);

    const missingReport = validateStructuredReport("Hola mundo", "__CODEPRO_REPORT_abc__:");
    expect(missingReport.ok).toBe(false);
    if (!missingReport.ok) {
      expect(missingReport.verdict.reasonCode).toBe("no_report");
    }

    const gradedCheat = await gradeSubmission({
      lessonSlug: "pensamiento-computacional-y-descomposicion",
      exerciseSlug: "m0-total-pedido",
      language: "python",
      code: "import sys\nsys.exit(0)",
    });
    expect(gradedCheat.status).toBe("cheat_detected");
  });

  it("aplica límite de tasa en memoria cuando Upstash no está configurado", async () => {
    const id = `test-user-${Date.now()}`;
    const r1 = await checkRateLimit(id, 2, 60_000);
    const r2 = await checkRateLimit(id, 2, 60_000);
    const r3 = await checkRateLimit(id, 2, 60_000);
    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);
  });
});
