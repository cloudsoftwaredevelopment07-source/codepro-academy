import { z } from "zod";
import { ALL_LESSONS, GLOSSARY_BY_SLUG, GLOSSARY_TERMS, MODULES, TRACKS } from "@/content/index";
import {
  curriculumModuleSchema,
  glossaryTermSchema,
  lessonSchema,
  trackSchema,
} from "@/content/schemas";

export function validateCurriculumContent(): {
  tracksCount: number;
  modulesCount: number;
  lessonsCount: number;
  glossaryCount: number;
} {
  const parsedTracks = z.array(trackSchema).min(3).parse(TRACKS);
  const parsedModules = z.array(curriculumModuleSchema).length(8).parse(MODULES);
  const parsedGlossary = z.array(glossaryTermSchema).min(30).parse(GLOSSARY_TERMS);
  const parsedLessons = z.array(lessonSchema).min(12).parse(ALL_LESSONS);

  const uniqueGlossarySlugs = new Set(parsedGlossary.map((g) => g.slug));
  if (uniqueGlossarySlugs.size !== parsedGlossary.length) {
    throw new Error("Existen slugs duplicados en GLOSSARY_TERMS.");
  }

  const uniqueLessonSlugs = new Set(parsedLessons.map((l) => l.slug));
  if (uniqueLessonSlugs.size !== parsedLessons.length) {
    throw new Error("Existen slugs duplicados en ALL_LESSONS.");
  }

  const moduleSlugs = new Set(parsedModules.map((m) => m.slug));
  for (const lesson of parsedLessons) {
    if (!moduleSlugs.has(lesson.moduleSlug)) {
      throw new Error(`La lección ${lesson.slug} referencia un módulo inexistente: ${lesson.moduleSlug}`);
    }
    for (const termSlug of lesson.glossarySlugs) {
      if (!GLOSSARY_BY_SLUG[termSlug]) {
        throw new Error(`La lección ${lesson.slug} referencia un término inexistente: ${termSlug}`);
      }
    }
    if (lesson.primm.predictCorrectIndex >= lesson.primm.predictOptions.length) {
      throw new Error(`predictCorrectIndex fuera de rango en la lección ${lesson.slug}`);
    }
  }

  // Verifica que cada lección listada en secciones de módulos exista
  for (const mod of parsedModules) {
    for (const section of mod.sections) {
      for (const slug of section.lessonSlugs) {
        if (!uniqueLessonSlugs.has(slug)) {
          throw new Error(`La sección ${section.slug} referencia una lección inexistente: ${slug}`);
        }
      }
    }
  }

  return {
    tracksCount: parsedTracks.length,
    modulesCount: parsedModules.length,
    lessonsCount: parsedLessons.length,
    glossaryCount: parsedGlossary.length,
  };
}

export function runContentValidation(): void {
  const stats = validateCurriculumContent();
  console.log(
    `✔ Catálogo validado con Zod: ${stats.tracksCount} rutas, ${stats.modulesCount} módulos, ${stats.lessonsCount} lecciones, ${stats.glossaryCount} términos de glosario.`,
  );
}
