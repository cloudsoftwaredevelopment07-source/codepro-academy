#!/usr/bin/env node
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const entry = path.join(root, "src/content/index.ts");
const esbuild = await import("esbuild");
const cacheDir = path.join(root, "node_modules/.cache");
mkdirSync(cacheDir, { recursive: true });
const tmpOut = path.join(cacheDir, `codepro-seed-${Date.now()}.mjs`);

function sqlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function sqlJson(value) {
  return `${sqlString(JSON.stringify(value))}::jsonb`;
}

try {
  await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    platform: "node",
    format: "esm",
    packages: "external",
    tsconfig: path.join(root, "tsconfig.json"),
    outfile: tmpOut,
    absWorkingDir: root,
  });

  const { TRACKS, MODULES, ALL_LESSONS, GLOSSARY_TERMS } = await import(
    pathToFileURL(tmpOut).href
  );

  const lines = [
    "-- Semilla idempotente sincronizada automáticamente desde src/content/",
    "-- Compatible con ejecuciones repetidas en Supabase SQL Editor.",
    "",
  ];

  // Tracks
  TRACKS.forEach((t, idx) => {
    lines.push(
      `insert into public.tracks (slug, name, language, tagline, description, sort_order) values (${sqlString(t.slug)}, ${sqlString(t.name)}, ${sqlString(t.language)}, ${sqlString(t.tagline)}, ${sqlString(t.description)}, ${idx}) on conflict (slug) do update set name = excluded.name, language = excluded.language, tagline = excluded.tagline, description = excluded.description, sort_order = excluded.sort_order;`,
    );
  });
  lines.push("");

  // Modules
  MODULES.forEach((m) => {
    const langs = `array[${m.languages.map((l) => sqlString(l)).join(", ")}]::text[]`;
    lines.push(
      `insert into public.modules (code, slug, title, level, summary, competencies, languages, sort_order) values (${sqlString(m.code)}, ${sqlString(m.slug)}, ${sqlString(m.title)}, ${sqlString(m.level)}, ${sqlString(m.summary)}, ${sqlJson(m.competencies)}, ${langs}, ${m.order}) on conflict (slug) do update set code = excluded.code, title = excluded.title, level = excluded.level, summary = excluded.summary, competencies = excluded.competencies, languages = excluded.languages, sort_order = excluded.sort_order;`,
    );
  });
  lines.push("");

  // Sections
  MODULES.forEach((m) => {
    m.sections.forEach((s, idx) => {
      lines.push(
        `insert into public.sections (module_id, slug, title, description, sort_order) values ((select id from public.modules where slug = ${sqlString(m.slug)}), ${sqlString(s.slug)}, ${sqlString(s.title)}, ${sqlString(s.description)}, ${idx}) on conflict (slug) do update set title = excluded.title, description = excluded.description, sort_order = excluded.sort_order;`,
      );
    });
  });
  lines.push("");

  // Glossary terms (30)
  GLOSSARY_TERMS.forEach((g) => {
    lines.push(
      `insert into public.glossary_terms (slug, term, category, module_code, short_definition, analogy, analogy_limit, technical_definition, examples, common_mistake) values (${sqlString(g.slug)}, ${sqlString(g.term)}, ${sqlString(g.category)}, ${sqlString(g.moduleCode)}, ${sqlString(g.shortDefinition)}, ${sqlString(g.analogy)}, ${sqlString(g.analogyLimit)}, ${sqlString(g.technicalDefinition)}, ${sqlJson(g.examples)}, ${sqlString(g.commonMistake)}) on conflict (slug) do update set term = excluded.term, category = excluded.category, module_code = excluded.module_code, short_definition = excluded.short_definition, analogy = excluded.analogy, analogy_limit = excluded.analogy_limit, technical_definition = excluded.technical_definition, examples = excluded.examples, common_mistake = excluded.common_mistake;`,
    );
  });
  lines.push("");

  // Lessons + Glossary links
  ALL_LESSONS.forEach((l) => {
    lines.push(
      `insert into public.lessons (module_id, section_id, slug, title, subtitle, language, duration_min, sort_order, content_json) values ((select id from public.modules where slug = ${sqlString(l.moduleSlug)}), (select id from public.sections where slug = ${sqlString(l.sectionSlug)}), ${sqlString(l.slug)}, ${sqlString(l.title)}, ${sqlString(l.subtitle)}, ${sqlString(l.language)}, ${l.durationMin}, ${l.order}, ${sqlJson(l)}) on conflict (slug) do update set title = excluded.title, subtitle = excluded.subtitle, language = excluded.language, duration_min = excluded.duration_min, sort_order = excluded.sort_order, content_json = excluded.content_json;`,
    );
    l.glossarySlugs.forEach((gSlug) => {
      lines.push(
        `insert into public.lesson_glossary_links (lesson_id, glossary_term_id) values ((select id from public.lessons where slug = ${sqlString(l.slug)}), (select id from public.glossary_terms where slug = ${sqlString(gSlug)})) on conflict do nothing;`,
      );
    });
    const ex = l.exercise;
    lines.push(
      `insert into public.exercises (lesson_slug, slug, title, language, instructions, starter_code) values (${sqlString(l.slug)}, ${sqlString(ex.slug)}, ${sqlString(ex.title)}, ${sqlString(ex.language)}, ${sqlString(ex.instructions)}, ${sqlJson(ex.starterCode)}) on conflict (slug) do update set title = excluded.title, language = excluded.language, instructions = excluded.instructions, starter_code = excluded.starter_code;`,
    );
    ex.testCases.forEach((tc, tcIdx) => {
      lines.push(
        `insert into public.exercise_test_cases (exercise_id, code_id, name, description, input_stdin, expected_stdout_contains, expected_stdout_exact, assertion_code, is_hidden, sort_order) values ((select id from public.exercises where slug = ${sqlString(ex.slug)}), ${sqlString(tc.id)}, ${sqlString(tc.name)}, ${sqlString(tc.description)}, ${sqlString(tc.inputStdin ?? "")}, ${tc.expectedStdoutContains ? sqlString(tc.expectedStdoutContains) : "null"}, ${tc.expectedStdoutExact ? sqlString(tc.expectedStdoutExact) : "null"}, ${tc.pythonAssertion ? sqlString(tc.pythonAssertion) : "null"}, ${tc.isHidden ? "true" : "false"}, ${tcIdx}) on conflict (code_id) do update set name = excluded.name, description = excluded.description, expected_stdout_contains = excluded.expected_stdout_contains, assertion_code = excluded.assertion_code, is_hidden = excluded.is_hidden, sort_order = excluded.sort_order;`,
      );
    });
  });

  writeFileSync(path.join(root, "supabase/seed.sql"), `${lines.join("\n")}\n`, "utf8");
  console.log(
    `✔ supabase/seed.sql generado (${TRACKS.length} rutas, ${MODULES.length} módulos, ${ALL_LESSONS.length} lecciones, ${GLOSSARY_TERMS.length} términos).`,
  );
} finally {
  if (existsSync(tmpOut)) unlinkSync(tmpOut);
}
