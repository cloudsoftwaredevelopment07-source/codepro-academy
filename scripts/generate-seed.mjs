#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const entry = path.join(root, "src/content/index.ts");
const catalogEntry = path.join(root, "src/lib/credentials/catalog.ts");
const esbuild = await import("esbuild");
const cacheDir = path.join(root, "node_modules/.cache");
mkdirSync(cacheDir, { recursive: true });
const tmpOut = path.join(cacheDir, `codepro-seed-${Date.now()}.mjs`);
const tmpCat = path.join(cacheDir, `codepro-cat-${Date.now()}.mjs`);

function sqlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function sqlJson(value) {
  return `${sqlString(JSON.stringify(value))}::jsonb`;
}

try {
  await Promise.all([
    esbuild.build({
      entryPoints: [entry],
      bundle: true,
      platform: "node",
      format: "esm",
      packages: "external",
      tsconfig: path.join(root, "tsconfig.json"),
      outfile: tmpOut,
      absWorkingDir: root,
    }),
    esbuild.build({
      entryPoints: [catalogEntry],
      bundle: true,
      platform: "node",
      format: "esm",
      packages: "external",
      tsconfig: path.join(root, "tsconfig.json"),
      outfile: tmpCat,
      absWorkingDir: root,
    }),
  ]);

  const { TRACKS, MODULES, ALL_LESSONS, GLOSSARY_TERMS } = await import(
    pathToFileURL(tmpOut).href
  );
  const { BADGE_TEMPLATES } = await import(pathToFileURL(tmpCat).href);

  const lines = [
    "-- Semilla idempotente sincronizada automáticamente desde src/content/ y src/lib/credentials/catalog.ts",
    "-- Compatible con ejecuciones repetidas en Supabase SQL Editor.",
    "",
  ];

  TRACKS.forEach((t, idx) => {
    lines.push(
      `insert into public.tracks (slug, name, language, tagline, description, sort_order) values (${sqlString(t.slug)}, ${sqlString(t.name)}, ${sqlString(t.language)}, ${sqlString(t.tagline)}, ${sqlString(t.description)}, ${idx}) on conflict (slug) do update set name = excluded.name, language = excluded.language, tagline = excluded.tagline, description = excluded.description, sort_order = excluded.sort_order;`,
    );
  });
  lines.push("");

  MODULES.forEach((m) => {
    const langs = `array[${m.languages.map((l) => sqlString(l)).join(", ")}]::text[]`;
    lines.push(
      `insert into public.modules (code, slug, title, level, summary, competencies, languages, sort_order) values (${sqlString(m.code)}, ${sqlString(m.slug)}, ${sqlString(m.title)}, ${sqlString(m.level)}, ${sqlString(m.summary)}, ${sqlJson(m.competencies)}, ${langs}, ${m.order}) on conflict (slug) do update set code = excluded.code, title = excluded.title, level = excluded.level, summary = excluded.summary, competencies = excluded.competencies, languages = excluded.languages, sort_order = excluded.sort_order;`,
    );
  });
  lines.push("");

  MODULES.forEach((m) => {
    m.sections.forEach((s, idx) => {
      lines.push(
        `insert into public.sections (module_id, slug, title, description, sort_order) values ((select id from public.modules where slug = ${sqlString(m.slug)}), ${sqlString(s.slug)}, ${sqlString(s.title)}, ${sqlString(s.description)}, ${idx}) on conflict (slug) do update set title = excluded.title, description = excluded.description, sort_order = excluded.sort_order;`,
      );
    });
  });
  lines.push("");

  GLOSSARY_TERMS.forEach((g) => {
    lines.push(
      `insert into public.glossary_terms (slug, term, category, module_code, short_definition, analogy, analogy_limit, technical_definition, examples, common_mistake) values (${sqlString(g.slug)}, ${sqlString(g.term)}, ${sqlString(g.category)}, ${sqlString(g.moduleCode)}, ${sqlString(g.shortDefinition)}, ${sqlString(g.analogy)}, ${sqlString(g.analogyLimit)}, ${sqlString(g.technicalDefinition)}, ${sqlJson(g.examples)}, ${sqlString(g.commonMistake)}) on conflict (slug) do update set term = excluded.term, category = excluded.category, module_code = excluded.module_code, short_definition = excluded.short_definition, analogy = excluded.analogy, analogy_limit = excluded.analogy_limit, technical_definition = excluded.technical_definition, examples = excluded.examples, common_mistake = excluded.common_mistake;`,
    );
  });
  lines.push("");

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
  lines.push("");

  BADGE_TEMPLATES.forEach((bt) => {
    const reqArr = `array[${bt.requiredLessonSlugs.map((s) => sqlString(s)).join(", ")}]::text[]`;
    lines.push(
      `insert into public.badge_templates (slug, name, description, criteria_narrative, level, accent_hex, required_lesson_slugs, alignments) values (${sqlString(bt.slug)}, ${sqlString(bt.name)}, ${sqlString(bt.description)}, ${sqlString(bt.criteriaNarrative)}, ${sqlString(bt.level)}, ${sqlString(bt.accentHex)}, ${reqArr}, ${sqlJson(bt.alignments)}) on conflict (slug) do update set name = excluded.name, description = excluded.description, criteria_narrative = excluded.criteria_narrative, level = excluded.level, accent_hex = excluded.accent_hex, required_lesson_slugs = excluded.required_lesson_slugs, alignments = excluded.alignments;`,
    );
  });

  const seedContent = `${lines.join("\n")}\n`;
  writeFileSync(path.join(root, "supabase/seed.sql"), seedContent, "utf8");

  // Consolidación idempotente total
  const migrationFiles = [
    "supabase/migrations/0001_core_profiles_progress.sql",
    "supabase/migrations/0002_curriculum_glossary.sql",
    "supabase/migrations/0003_exercises_submissions.sql",
    "supabase/migrations/0004_credentials_privacy.sql",
    "supabase/migrations/0005_code_studio_workspaces.sql",
  ];

  const consolidated = [
    "-- ============================================================================",
    "-- CODEPRO ACADEMY — SCRIPT CONSOLIDADO IDEMPOTENTE (EJECUTAR UNA SOLA VEZ)",
    "-- Incluye migraciones 0001..0004 + semilla completa de currículo y credenciales.",
    "-- Seguro para volver a ejecutar sin pérdida de datos.",
    "-- ============================================================================",
    "",
  ];

  for (const rel of migrationFiles) {
    const full = path.join(root, rel);
    if (existsSync(full)) {
      consolidated.push(`-- >>> ${rel}`);
      consolidated.push(readFileSync(full, "utf8").trim());
      consolidated.push("");
    }
  }

  consolidated.push("-- >>> supabase/seed.sql");
  consolidated.push(seedContent.trim());
  consolidated.push("");

  writeFileSync(
    path.join(root, "supabase/APPLY_ALL_IDEMPOTENT.sql"),
    consolidated.join("\n"),
    "utf8",
  );

  console.log(
    `✔ supabase/seed.sql y supabase/APPLY_ALL_IDEMPOTENT.sql generados (${TRACKS.length} rutas, ${MODULES.length} módulos, ${ALL_LESSONS.length} lecciones, ${GLOSSARY_TERMS.length} términos, ${BADGE_TEMPLATES.length} plantillas OB 3.0).`,
  );
} finally {
  if (existsSync(tmpOut)) unlinkSync(tmpOut);
  if (existsSync(tmpCat)) unlinkSync(tmpCat);
}
