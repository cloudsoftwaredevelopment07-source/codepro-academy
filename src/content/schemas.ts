import { z } from "zod";

export const languageSchema = z.enum(["python", "java", "csharp"]);
export type Language = z.infer<typeof languageSchema>;

export const trackSchema = z.object({
  slug: z.string().min(2),
  name: z.string().min(2),
  language: languageSchema,
  badgeLabel: z.string().min(2),
  tagline: z.string().min(10),
  description: z.string().min(20),
});
export type Track = z.infer<typeof trackSchema>;

export const glossaryTermSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  term: z.string().min(2),
  category: z.enum([
    "Fundamentos",
    "Memoria y Tipos",
    "Control de Flujo",
    "Funciones y Estructuras",
    "Puente Multi-Lenguaje",
    "Calidad y Pruebas",
  ]),
  moduleCode: z.enum(["M0", "M1", "M2", "M3", "M4", "M5", "M6", "M7"]),
  shortDefinition: z.string().min(15),
  analogy: z.string().min(20),
  analogyLimit: z.string().min(20),
  technicalDefinition: z.string().min(20),
  examples: z.object({
    python: z.string().min(5),
    java: z.string().min(5),
    csharp: z.string().min(5),
  }),
  commonMistake: z.string().min(15),
});
export type GlossaryTerm = z.infer<typeof glossaryTermSchema>;

export const falseFriendCardSchema = z.object({
  id: z.string().min(2),
  title: z.string().min(5),
  concept: z.string().min(5),
  trapSummary: z.string().min(15),
  pythonCode: z.string().min(5),
  pythonBehavior: z.string().min(10),
  javaCode: z.string().min(5),
  javaBehavior: z.string().min(10),
  csharpCode: z.string().min(5),
  csharpBehavior: z.string().min(10),
  ruleOfThumb: z.string().min(15),
});
export type FalseFriendCard = z.infer<typeof falseFriendCardSchema>;

export const parsonsBlockSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  expectedOrder: z.number().int().min(-1),
  expectedIndent: z.number().int().min(0).max(4),
  distractor: z.boolean().optional(),
  hint: z.string().optional(),
});
export type ParsonsBlock = z.infer<typeof parsonsBlockSchema>;

export const parsonsProblemSchema = z.object({
  id: z.string().min(2),
  title: z.string().min(5),
  prompt: z.string().min(15),
  language: languageSchema,
  blocks: z.array(parsonsBlockSchema).min(4),
});
export type ParsonsProblem = z.infer<typeof parsonsProblemSchema>;

export const testCaseSchema = z.object({
  id: z.string().min(2),
  name: z.string().min(3),
  description: z.string().min(5),
  inputStdin: z.string().default(""),
  expectedStdoutContains: z.string().optional(),
  expectedStdoutExact: z.string().optional(),
  pythonAssertion: z.string().optional(),
  javaAssertion: z.string().optional(),
  csharpAssertion: z.string().optional(),
  isHidden: z.boolean().default(false),
});
export type ExerciseTestCase = z.infer<typeof testCaseSchema>;

export const lessonExerciseSchema = z.object({
  slug: z.string().min(2),
  title: z.string().min(5),
  language: languageSchema,
  supportedLanguages: z.array(languageSchema).min(1),
  instructions: z.string().min(20),
  defaultStdin: z.string().default(""),
  starterCode: z.object({
    python: z.string().min(5),
    java: z.string().min(5),
    csharp: z.string().min(5),
  }),
  solutionHint: z.string().min(10),
  testCases: z.array(testCaseSchema).min(2),
});
export type LessonExercise = z.infer<typeof lessonExerciseSchema>;

export const semanticWaveSchema = z.object({
  unpack: z.object({
    heading: z.string().min(5),
    body: z.string().min(30),
    realWorldExample: z.string().min(20),
  }),
  formalize: z.object({
    heading: z.string().min(5),
    body: z.string().min(30),
    keyRules: z.array(z.string().min(10)).min(2),
  }),
  repack: z.object({
    heading: z.string().min(5),
    body: z.string().min(30),
    engineeringTakeaway: z.string().min(20),
  }),
});

export const primmSchema = z.object({
  predictPrompt: z.string().min(15),
  predictOptions: z.array(z.string().min(1)).min(3),
  predictCorrectIndex: z.number().int().min(0),
  predictExplanation: z.string().min(15),
  runGoal: z.string().min(15),
  investigateQuestions: z.array(z.string().min(10)).min(2),
  modifyTask: z.string().min(15),
  makeTask: z.string().min(15),
});

export const lessonSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  moduleSlug: z.string().regex(/^[a-z0-9-]+$/),
  sectionSlug: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().min(1),
  title: z.string().min(5),
  subtitle: z.string().min(10),
  language: languageSchema,
  durationMin: z.number().int().min(5).max(90),
  objectives: z.array(z.string().min(10)).min(2),
  glossarySlugs: z.array(z.string().min(2)).min(2),
  semanticWave: semanticWaveSchema,
  subgoals: z.array(z.object({ step: z.string().min(3), explanation: z.string().min(10) })).optional(),
  primm: primmSchema,
  falseFriends: z.array(falseFriendCardSchema).optional(),
  parsons: parsonsProblemSchema.optional(),
  exercise: lessonExerciseSchema,
});
export type Lesson = z.infer<typeof lessonSchema>;

export const curriculumSectionSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(4),
  description: z.string().min(10),
  lessonSlugs: z.array(z.string()),
});

export const curriculumModuleSchema = z.object({
  code: z.enum(["M0", "M1", "M2", "M3", "M4", "M5", "M6", "M7"]),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().min(0).max(7),
  title: z.string().min(5),
  level: z.string().min(4),
  summary: z.string().min(20),
  competencies: z.array(z.string().min(3)).min(2),
  languages: z.array(languageSchema).min(1),
  trackSlugs: z.array(z.string()).min(1),
  sections: z.array(curriculumSectionSchema),
});
export type CurriculumModule = z.infer<typeof curriculumModuleSchema>;
