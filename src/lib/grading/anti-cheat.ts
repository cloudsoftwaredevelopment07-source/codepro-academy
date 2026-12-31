import type { Language } from "@/content/schemas";

export interface AntiCheatVerdict {
  flagged: boolean;
  reasonCode: string | null;
  message: string | null;
}

const CHEAT_PATTERNS: Record<Language, { code: string; pattern: RegExp; message: string }[]> = {
  python: [
    {
      code: "process_exit",
      pattern: /\b(sys\.exit|os\._exit|quit|exit)\s*\(/,
      message:
        "Detectamos una salida forzada del proceso (`sys.exit`/`os._exit`). El calificador no permite terminar el runner prematuramente.",
    },
    {
      code: "report_forgery",
      pattern: /__CODEPRO_REPORT__/,
      message: "Detectamos un intento de falsificar el marcador interno de reporte del calificador.",
    },
  ],
  java: [
    {
      code: "process_exit",
      pattern: /\b(System\.exit|Runtime\.getRuntime\(\)\.halt)\s*\(/,
      message:
        "Detectamos una salida forzada de la JVM (`System.exit`/`Runtime.halt`). Resuelve el ejercicio devolviendo valores limpios.",
    },
    {
      code: "report_forgery",
      pattern: /__CODEPRO_REPORT__/,
      message: "Detectamos un intento de manipular el marcador interno de pruebas.",
    },
  ],
  csharp: [
    {
      code: "process_exit",
      pattern: /\b(Environment\.Exit|Environment\.FailFast)\s*\(/,
      message:
        "Detectamos una terminación forzada del runtime (`Environment.Exit`/`FailFast`), bloqueada por la política de integridad académica.",
    },
    {
      code: "report_forgery",
      pattern: /__CODEPRO_REPORT__/,
      message: "Detectamos un intento de falsificar la salida del reporte de pruebas.",
    },
  ],
};

export function inspectSourceForCheating(
  code: string,
  language: Language,
): AntiCheatVerdict {
  for (const rule of CHEAT_PATTERNS[language]) {
    if (rule.pattern.test(code)) {
      return {
        flagged: true,
        reasonCode: rule.code,
        message: rule.message,
      };
    }
  }
  return { flagged: false, reasonCode: null, message: null };
}

export function validateStructuredReport(
  stdout: string,
  sentinel: string,
): { ok: true; payloadJson: string } | { ok: false; verdict: AntiCheatVerdict } {
  const markerIndex = stdout.lastIndexOf(sentinel);
  if (markerIndex === -1) {
    return {
      ok: false,
      verdict: {
        flagged: true,
        reasonCode: "no_report",
        message:
          "El programa finalizó sin emitir el reporte estructurado de pruebas (`no_report`). Verifica que tu código no aborte el proceso ni sobrescriba stdout.",
      },
    };
  }

  const after = stdout.slice(markerIndex + sentinel.length).trim();
  const firstLine = after.split(/\r?\n/)[0]?.trim() ?? "";
  if (!firstLine.startsWith("{")) {
    return {
      ok: false,
      verdict: {
        flagged: true,
        reasonCode: "no_report",
        message: "El reporte de evaluación llegó incompleto o alterado (`no_report`).",
      },
    };
  }

  return { ok: true, payloadJson: firstLine };
}
