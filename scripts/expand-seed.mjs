#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const catalog = JSON.parse(readFileSync(join(root, "src/content/catalog.json"), "utf8"));
const glossary = JSON.parse(readFileSync(join(root, "src/content/glossary.json"), "utf8"));
const exercises = JSON.parse(readFileSync(join(root, "src/content/exercises.json"), "utf8"));

function sql(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

const lines = [
  "-- Semilla curricular alineada con src/content/*.json",
  "insert into public.tracks (slug, title, description, language, order_index, is_published)",
  "values",
  catalog.tracks
    .map(
      (track) =>
        `  (${sql(track.slug)}, ${sql(track.title)}, ${sql(track.description)}, ${sql(track.language)}, ${track.orderIndex}, true)`,
    )
    .join(",\n"),
  "on conflict (slug) do update set title = excluded.title, description = excluded.description, language = excluded.language, order_index = excluded.order_index, is_published = excluded.is_published;",
  "",
];

for (const courseModule of catalog.modules) {
  lines.push(`insert into public.modules (track_id, code, slug, title, level, digcomp_ref, cs2023_ref, sfia_ref, order_index, is_published)`);
  lines.push(`select id, ${sql(courseModule.code)}, ${sql(courseModule.slug)}, ${sql(courseModule.title)}, ${sql(courseModule.level)}, ${sql(courseModule.digcompRef)}, ${sql(courseModule.cs2023Ref)}, ${sql(courseModule.sfiaRef)}, ${courseModule.orderIndex}, true`);
  lines.push(`from public.tracks where slug = ${sql(courseModule.trackSlug)}`);
  lines.push(`on conflict (slug) do update set title = excluded.title, level = excluded.level, order_index = excluded.order_index;`);
  lines.push("");
  lines.push(`insert into public.sections (module_id, slug, title, order_index)`);
  lines.push(`select id, 'contenido', ${sql(courseModule.title)}, 1 from public.modules where slug = ${sql(courseModule.slug)}`);
  lines.push(`on conflict (module_id, slug) do update set title = excluded.title;`);
  lines.push("");
}

for (const lesson of catalog.lessons) {
  lines.push(`insert into public.lessons (section_id, slug, title, estimated_minutes, primary_language, semantic_wave_json, primm_json, starter_code_json, false_friends_json, subgoals_json, order_index, is_published)`);
  lines.push(`select s.id, ${sql(lesson.slug)}, ${sql(lesson.title)}, ${lesson.estimatedMinutes}, ${sql(lesson.primaryLanguage)}, ${sql(JSON.stringify(lesson.semanticWave))}::jsonb, ${sql(JSON.stringify(lesson.primm))}::jsonb, ${sql(JSON.stringify(lesson.starterCode))}::jsonb, ${sql(JSON.stringify(lesson.falseFriends))}::jsonb, ${sql(JSON.stringify(lesson.subgoals))}::jsonb, ${lesson.orderIndex}, true`);
  lines.push(`from public.sections s join public.modules m on m.id = s.module_id where m.slug = ${sql(lesson.moduleSlug)} and s.slug = 'contenido'`);
  lines.push(`on conflict (section_id, slug) do update set title = excluded.title, primm_json = excluded.primm_json, semantic_wave_json = excluded.semantic_wave_json;`);
  lines.push("");
}

for (const term of glossary.terms) {
  lines.push(`insert into public.glossary_terms (slug, term, category, simple_definition, everyday_analogy, analogy_limit, formal_definition, code_examples_json, common_error, module_code)`);
  lines.push(`values (${sql(term.slug)}, ${sql(term.term)}, ${sql(term.category)}, ${sql(term.simpleDefinition)}, ${sql(term.everydayAnalogy)}, ${sql(term.analogyLimit)}, ${sql(term.formalDefinition)}, ${sql(JSON.stringify(term.codeExamples))}::jsonb, ${sql(term.commonError)}, ${sql(term.moduleCode)})`);
  lines.push(`on conflict (slug) do update set term = excluded.term, simple_definition = excluded.simple_definition, formal_definition = excluded.formal_definition;`);
  lines.push("");
}

for (const exercise of exercises.items) {
  lines.push(`insert into public.exercises (lesson_id, slug, title, instructions_md, language, starter_files_json, max_score, pass_threshold, test_framework)`);
  lines.push(`select l.id, ${sql(exercise.slug)}, ${sql(exercise.title)}, ${sql(exercise.instructionsMd)}, ${sql(exercise.language)}, ${sql(JSON.stringify(exercise.starterFiles))}::jsonb, ${exercise.maxScore}, ${exercise.passThreshold}, ${sql(exercise.testFramework)}`);
  lines.push(`from public.lessons l where l.slug = ${sql(exercise.lessonSlug)}`);
  lines.push(`on conflict (slug) do update set title = excluded.title, instructions_md = excluded.instructions_md;`);
  lines.push("");
}

writeFileSync(join(root, "supabase/seed.sql"), `${lines.join("\n")}\n`);
console.log("seed.sql actualizado");
