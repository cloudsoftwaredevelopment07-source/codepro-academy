import { z } from "zod";

export const semanticWaveStepSchema = z.object({
  id: z.string(),
  label: z.string(),
  direction: z.enum(["descenso", "meseta", "ascenso"]),
  text: z.string().min(20),
});

export const primmSchema = z.object({
  predict: z.object({
    prompt: z.string(),
    starterCode: z.string(),
    language: z.enum(["python", "java", "csharp"]),
  }),
  run: z.object({
    instructions: z.string(),
  }),
  investigate: z.object({
    questions: z.array(z.string()).min(1),
    parsons: z
      .object({
        prompt: z.string(),
        lines: z.array(
          z.object({
            id: z.string(),
            text: z.string(),
            indent: z.number().int().min(0),
            distractor: z.boolean().optional(),
          }),
        ),
        solutionIds: z.array(z.string()),
      })
      .optional(),
  }),
  modify: z.object({
    challenges: z.array(z.string()).min(1),
  }),
  make: z.object({
    prompt: z.string(),
    exerciseSlug: z.string().optional(),
  }),
});

export const lessonSchema = z.object({
  id: z.string(),
  moduleSlug: z.string(),
  slug: z.string(),
  title: z.string(),
  estimatedMinutes: z.number().int().positive(),
  primaryLanguage: z.enum(["python", "java", "csharp", "multi"]),
  semanticWave: z.array(semanticWaveStepSchema).min(3),
  primm: primmSchema,
  starterCode: z.record(z.string(), z.string()),
  falseFriends: z
    .array(
      z.object({
        title: z.string(),
        python: z.string(),
        java: z.string(),
        csharp: z.string(),
        note: z.string(),
      }),
    )
    .default([]),
  subgoals: z.array(z.string()).default([]),
  glossarySlugs: z.array(z.string()).default([]),
  orderIndex: z.number().int(),
});

export const catalogSchema = z.object({
  tracks: z.array(
    z.object({
      id: z.string(),
      slug: z.string(),
      title: z.string(),
      description: z.string(),
      language: z.string(),
      orderIndex: z.number().int(),
    }),
  ),
  modules: z.array(
    z.object({
      id: z.string(),
      trackSlug: z.string(),
      code: z.string(),
      slug: z.string(),
      title: z.string(),
      level: z.string(),
      digcompRef: z.string(),
      cs2023Ref: z.string(),
      sfiaRef: z.string(),
      orderIndex: z.number().int(),
      summary: z.string(),
    }),
  ),
  lessons: z.array(lessonSchema),
});

export const glossarySchema = z.object({
  terms: z.array(
    z.object({
      id: z.string(),
      slug: z.string(),
      term: z.string(),
      category: z.string(),
      simpleDefinition: z.string(),
      everydayAnalogy: z.string(),
      analogyLimit: z.string(),
      formalDefinition: z.string(),
      codeExamples: z.object({
        python: z.string(),
        java: z.string(),
        csharp: z.string(),
      }),
      commonError: z.string(),
      moduleCode: z.string(),
    }),
  ),
});

export const exercisesSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      lessonSlug: z.string(),
      slug: z.string(),
      title: z.string(),
      instructionsMd: z.string(),
      language: z.enum(["python", "java", "csharp"]),
      starterFiles: z.record(z.string(), z.string()),
      maxScore: z.number(),
      passThreshold: z.number(),
      testFramework: z.enum(["pytest", "junit5", "xunit"]),
      tests: z.array(
        z.object({
          name: z.string(),
          isHidden: z.boolean(),
          testCode: z.string(),
          stdin: z.string().optional(),
          expectedOutput: z.string().optional(),
          weight: z.number(),
        }),
      ),
    }),
  ),
});

export type Catalog = z.infer<typeof catalogSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type GlossaryTerm = z.infer<typeof glossarySchema>["terms"][number];
export type Exercise = z.infer<typeof exercisesSchema>["items"][number];
