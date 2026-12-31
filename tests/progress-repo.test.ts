import { describe, expect, it } from "vitest";
import { getCatalog, getLesson } from "@/lib/content/repository";

describe("repositorio curricular local", () => {
  it("expone las tres rutas y el mapa M0-M7", () => {
    const catalog = getCatalog();
    expect(catalog.tracks).toHaveLength(3);
    expect(catalog.modules.some((module) => module.code === "M0")).toBe(true);
    expect(catalog.modules.some((module) => module.code === "M7")).toBe(true);
  });

  it("carga una lección PRIMM real", () => {
    const lesson = getLesson("m1-fundamentos-python", "variables-y-referencias");
    expect(lesson?.primm.predict.prompt.length).toBeGreaterThan(10);
    expect(lesson?.semanticWave.length).toBeGreaterThanOrEqual(3);
  });
});
