#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const errors = [];

function fail(message) {
  errors.push(message);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function assertSpanish(text, label) {
  if (typeof text !== "string" || text.trim().length < 8) {
    fail(`${label}: texto demasiado corto`);
    return;
  }
  const banned = ["lorem ipsum", "próximamente", "proximamente", "todo:", "placeholder"];
  const lower = text.toLowerCase();
  for (const token of banned) {
    if (lower.includes(token)) {
      fail(`${label}: contiene texto prohibido "${token}"`);
    }
  }
}

const curriculumDir = join(root, "src/content/curriculum");
const glossaryPath = join(root, "src/content/glossary.json");
const exercisesPath = join(root, "src/content/exercises.json");
const catalogPath = join(root, "src/content/catalog.json");

if (!existsSync(catalogPath)) fail("Falta src/content/catalog.json");
if (!existsSync(glossaryPath)) fail("Falta src/content/glossary.json");
if (!existsSync(curriculumDir)) fail("Falta src/content/curriculum");

if (existsSync(catalogPath)) {
  const catalog = readJson(catalogPath);
  if (!Array.isArray(catalog.tracks) || catalog.tracks.length < 3) {
    fail("El catálogo debe incluir las 3 rutas");
  }
  if (!Array.isArray(catalog.modules) || catalog.modules.length < 8) {
    fail("El catálogo debe incluir el mapa M0–M7");
  }
  for (const track of catalog.tracks ?? []) {
    assertSpanish(track.title, `track ${track.slug} title`);
    assertSpanish(track.description, `track ${track.slug} description`);
  }
  for (const courseModule of catalog.modules ?? []) {
    assertSpanish(courseModule.title, `module ${courseModule.code} title`);
    if (!courseModule.digcompRef || !courseModule.cs2023Ref || !courseModule.sfiaRef) {
      fail(`module ${courseModule.code}: faltan referencias DigComp/CS2023/SFIA`);
    }
  }
}

if (existsSync(glossaryPath)) {
  const glossary = readJson(glossaryPath);
  if (!Array.isArray(glossary.terms) || glossary.terms.length < 20) {
    fail("El glosario debe tener al menos 20 términos");
  }
  for (const term of glossary.terms ?? []) {
    assertSpanish(term.simpleDefinition, `${term.slug} simpleDefinition`);
    assertSpanish(term.everydayAnalogy, `${term.slug} everydayAnalogy`);
    assertSpanish(term.analogyLimit, `${term.slug} analogyLimit`);
    assertSpanish(term.formalDefinition, `${term.slug} formalDefinition`);
    assertSpanish(term.commonError, `${term.slug} commonError`);
    if (!term.codeExamples?.python || !term.codeExamples?.java || !term.codeExamples?.csharp) {
      fail(`${term.slug}: faltan ejemplos en Python, Java y C#`);
    }
  }
}

if (existsSync(curriculumDir)) {
  const files = readdirSync(curriculumDir).filter((name) => name.endsWith(".json"));
  if (files.length < 3) fail("Se esperan lecciones JSON de M0, M1 y M3");
  for (const file of files) {
    const lesson = readJson(join(curriculumDir, file));
    assertSpanish(lesson.title, `${file} title`);
    if (!lesson.primm?.predict || !lesson.primm?.run || !lesson.primm?.investigate || !lesson.primm?.modify || !lesson.primm?.make) {
      fail(`${file}: faltan estaciones PRIMM`);
    }
    if (!Array.isArray(lesson.semanticWave) || lesson.semanticWave.length < 3) {
      fail(`${file}: onda semántica incompleta`);
    }
  }
}

if (existsSync(exercisesPath)) {
  const exercises = readJson(exercisesPath);
  if (!Array.isArray(exercises.items) || exercises.items.length < 3) {
    fail("Se requieren ejercicios semilla pytest, JUnit 5 y xUnit");
  }
}

if (errors.length > 0) {
  for (const error of errors) console.error(`✖ ${error}`);
  process.exit(1);
}

console.log("Contenido curricular válido.");
