import { describe, expect, it } from "vitest";
import { searchGlossary } from "@/lib/content/repository";

describe("búsqueda del glosario en español", () => {
  it("encuentra Variable por término", () => {
    const results = searchGlossary("variable");
    expect(results.some((term) => term.slug === "variable")).toBe(true);
  });

  it("encuentra pila por analogía o definición", () => {
    const results = searchGlossary("pila");
    expect(results.some((term) => term.slug === "pila-stack")).toBe(true);
  });

  it("filtra por módulo", () => {
    const results = searchGlossary("", undefined, "M0");
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((term) => term.moduleCode === "M0")).toBe(true);
  });
});
