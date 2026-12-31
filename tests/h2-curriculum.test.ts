import { describe, expect, it } from "vitest";
import {
  ALL_LESSONS,
  GLOSSARY_TERMS,
  MODULES,
  TRACKS,
  getLessonByRoute,
} from "@/content";
import { validateCurriculumContent } from "@/content/validate";

describe("H2 — Currículo Zod, 12 lecciones M0-M3 y Glosario Vivo de 30 términos", () => {
  it("valida integridad completa del catálogo con Zod", () => {
    const stats = validateCurriculumContent();
    expect(stats.tracksCount).toBe(3);
    expect(stats.modulesCount).toBe(8);
    expect(stats.lessonsCount).toBe(12);
    expect(stats.glossaryCount).toBe(30);
  });

  it("cubre M0 (3), M1 (4), M2 (2) y M3 (3) en orden secuencial continuo", () => {
    const byMod = (slug: string) => ALL_LESSONS.filter((l) => l.moduleSlug === slug);
    expect(byMod("m0-pensamiento-computacional")).toHaveLength(3);
    expect(byMod("m1-fundamentos-python-3-14")).toHaveLength(4);
    expect(byMod("m2-datos-errores-pruebas-python")).toHaveLength(2);
    expect(byMod("m3-puente-multi-lenguaje")).toHaveLength(3);

    const first = getLessonByRoute(
      "m0-pensamiento-computacional",
      "pensamiento-computacional-y-descomposicion",
    );
    expect(first?.previous).toBeNull();
    expect(first?.next?.slug).toBe("la-maquina-nocional-pila-y-monton");

    const last = getLessonByRoute(
      "m3-puente-multi-lenguaje",
      "laboratorio-falsos-amigos-fcc",
    );
    expect(last?.next).toBeNull();
    expect(last?.previous?.slug).toBe("python-a-csharp-14-dotnet-10");
    expect(last?.lesson.falseFriends?.length).toBeGreaterThanOrEqual(4);
  });

  it("garantiza los 5 bloques obligatorios en los 30 términos del glosario", () => {
    expect(TRACKS).toHaveLength(3);
    expect(MODULES).toHaveLength(8);
    for (const term of GLOSSARY_TERMS) {
      expect(term.shortDefinition.length).toBeGreaterThan(10);
      expect(term.analogy.length).toBeGreaterThan(15);
      expect(term.analogyLimit.length).toBeGreaterThan(15);
      expect(term.technicalDefinition.length).toBeGreaterThan(15);
      expect(term.examples.python.length).toBeGreaterThan(4);
      expect(term.examples.java.length).toBeGreaterThan(4);
      expect(term.examples.csharp.length).toBeGreaterThan(4);
      expect(term.commonMistake.length).toBeGreaterThan(10);
    }
  });
});
