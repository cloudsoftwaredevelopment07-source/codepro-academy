import catalogJson from "@/content/catalog.json";
import glossaryJson from "@/content/glossary.json";
import exercisesJson from "@/content/exercises.json";
import { catalogSchema, exercisesSchema, glossarySchema } from "@/content/schema";

const catalog = catalogSchema.parse(catalogJson);
const glossary = glossarySchema.parse(glossaryJson);
const exercises = exercisesSchema.parse(exercisesJson);

export function getCatalog() {
  return catalog;
}

export function getGlossary() {
  return glossary;
}

export function getExercises() {
  return exercises;
}

export function getLesson(moduleSlug: string, lessonSlug: string) {
  return catalog.lessons.find(
    (lesson) => lesson.moduleSlug === moduleSlug && lesson.slug === lessonSlug,
  );
}

export function searchGlossary(query: string, category?: string, moduleCode?: string) {
  const normalized = query.trim().toLocaleLowerCase("es");
  return glossary.terms.filter((term) => {
    const matchesQuery =
      normalized.length === 0 ||
      term.term.toLocaleLowerCase("es").includes(normalized) ||
      term.simpleDefinition.toLocaleLowerCase("es").includes(normalized) ||
      term.everydayAnalogy.toLocaleLowerCase("es").includes(normalized);
    const matchesCategory = !category || term.category === category;
    const matchesModule = !moduleCode || term.moduleCode === moduleCode;
    return matchesQuery && matchesCategory && matchesModule;
  });
}
