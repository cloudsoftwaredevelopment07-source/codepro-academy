import { z } from "zod";

export const languageSchema = z.enum(["python", "java", "csharp"]);
export type ExecutionLanguage = z.infer<typeof languageSchema>;

export const executeRequestSchema = z.object({
  language: languageSchema,
  code: z.string().min(1).max(50_000),
  stdin: z.string().max(10_000).optional().default(""),
  files: z
    .array(
      z.object({
        name: z.string().min(1).max(120),
        content: z.string().max(50_000),
      }),
    )
    .max(20)
    .optional(),
});

export const diagnosticSchema = z.object({
  quePaso: z.string(),
  linea: z.number().int().nullable(),
  analogiaRapida: z.string(),
  queRevisar: z.string(),
  glossarySlug: z.string().nullable(),
  raw: z.string(),
});

export const executeResponseSchema = z.object({
  stdout: z.string(),
  stderr: z.string(),
  compileOutput: z.string(),
  exitCode: z.number().int(),
  durationMs: z.number(),
  diagnostics: z.array(diagnosticSchema),
  provider: z.string(),
});

export type ExecuteRequest = z.infer<typeof executeRequestSchema>;
export type ExecuteResponse = z.infer<typeof executeResponseSchema>;
export type PedagogicalDiagnostic = z.infer<typeof diagnosticSchema>;

export const testSuiteRequestSchema = z.object({
  language: languageSchema,
  framework: z.enum(["pytest", "junit5", "xunit"]),
  files: z.array(
    z.object({
      name: z.string(),
      content: z.string(),
    }),
  ),
  expectedTestCount: z.number().int().positive(),
});

export const structuredTestSchema = z.object({
  name: z.string(),
  status: z.enum(["passed", "failed", "error", "skipped"]),
  message: z.string().nullable(),
});

export const testSuiteResponseSchema = z.object({
  reportPresent: z.boolean(),
  prematureExit: z.boolean(),
  tests: z.array(structuredTestSchema),
  compileOutput: z.string(),
  stdout: z.string(),
  stderr: z.string(),
  exitCode: z.number().int(),
  durationMs: z.number(),
});

export type TestSuiteRequest = z.infer<typeof testSuiteRequestSchema>;
export type TestSuiteResponse = z.infer<typeof testSuiteResponseSchema>;

export interface CodeExecutionProvider {
  runExploratory(request: ExecuteRequest): Promise<ExecuteResponse>;
  runTestSuite(request: TestSuiteRequest): Promise<TestSuiteResponse>;
  healthCheck(): Promise<{ ok: boolean; detail: string }>;
}
