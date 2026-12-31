import { GLOSSARY_BY_SLUG, GLOSSARY_TERMS } from "@/content/glossary";
import { LESSONS_M0_M1 } from "@/content/lessons-m0-m1";
import { LESSONS_M2_M3 } from "@/content/lessons-m2-m3";
import type { CurriculumModule, GlossaryTerm, Lesson } from "@/content/schemas";
import { MODULES, TRACKS } from "@/content/tracks-modules";

export { GLOSSARY_BY_SLUG, GLOSSARY_TERMS, MODULES, TRACKS };
export type { CurriculumModule, GlossaryTerm, Lesson };

export const ALL_LESSONS: Lesson[] = [...LESSONS_M0_M1, ...LESSONS_M2_M3].sort(
  (a, b) => a.order - b.order,
);

export const LESSONS_BY_SLUG: Record<string, Lesson> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.slug, lesson]),
);

export const MODULES_BY_SLUG: Record<string, CurriculumModule> = Object.fromEntries(
  MODULES.map((mod) => [mod.slug, mod]),
);

export function getLessonByRoute(moduleSlug: string, lessonSlug: string): {
  module: CurriculumModule;
  lesson: Lesson;
  sectionTitle: string;
  index: number;
  total: number;
  previous: Lesson | null;
  next: Lesson | null;
} | null {
  const mod = MODULES_BY_SLUG[moduleSlug];
  const lesson = LESSONS_BY_SLUG[lessonSlug];
  if (!mod || !lesson || lesson.moduleSlug !== mod.slug) {
    return null;
  }

  const section = mod.sections.find((s) => s.slug === lesson.sectionSlug);
  const index = ALL_LESSONS.findIndex((item) => item.slug === lesson.slug);
  const previous = index > 0 ? (ALL_LESSONS[index - 1] ?? null) : null;
  const next = index >= 0 && index < ALL_LESSONS.length - 1 ? (ALL_LESSONS[index + 1] ?? null) : null;

  return {
    module: mod,
    lesson,
    sectionTitle: section?.title ?? mod.title,
    index,
    total: ALL_LESSONS.length,
    previous,
    next,
  };
}

export function getGlossaryTermsForLesson(lesson: Lesson): GlossaryTerm[] {
  return lesson.glossarySlugs
    .map((slug) => GLOSSARY_BY_SLUG[slug])
    .filter((item): item is GlossaryTerm => Boolean(item));
}
