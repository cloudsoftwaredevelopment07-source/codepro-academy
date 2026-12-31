import { CompletionContext } from "@codemirror/autocomplete";
import { EditorState } from "@codemirror/state";
import { describe, expect, it } from "vitest";
import { executeBodySchema } from "@/lib/execution/execute-schema";
import {
  createStudioCompletionSource,
  getLanguageStdlibCompletions,
  indexWorkspaceSymbols,
} from "@/lib/studio/completions";
import {
  STUDIO_MAX_FILES,
  STUDIO_MAX_TOTAL_BYTES,
  buildFileTree,
  deleteNodePath,
  hasDuplicatePath,
  renameNodePath,
  sanitizeStudioPath,
  validateMultiFilePayload,
} from "@/lib/studio/paths";
import { STUDIO_TEMPLATES, createWorkspaceFromTemplate } from "@/lib/studio/templates";

describe("CodePro Studio — Sanitización de rutas y árbol de archivos", () => {
  it("acepta rutas relativas válidas y rechaza traversal (`..`), absolutas y caracteres inválidos", () => {
    expect(sanitizeStudioPath("modulos/saludo.py")).toEqual({
      ok: true,
      normalized: "modulos/saludo.py",
    });
    expect(sanitizeStudioPath("paquete/__init__.py").ok).toBe(true);
    expect(sanitizeStudioPath("modulos/").normalized).toBe("modulos");

    expect(sanitizeStudioPath("../etc/passwd").ok).toBe(false);
    expect(sanitizeStudioPath("modulos/../secreto.py").ok).toBe(false);
    expect(sanitizeStudioPath("/abs/main.py").ok).toBe(false);
    expect(sanitizeStudioPath("C:\\main.py").ok).toBe(false);
    expect(sanitizeStudioPath("carpeta con espacios/a.py").ok).toBe(false);
    expect(sanitizeStudioPath("").ok).toBe(false);
  });

  it("rechaza rutas duplicadas, más de 20 archivos y proyectos que superen 150 KB", () => {
    const dup = validateMultiFilePayload([
      { path: "main.py", content: "print(1)" },
      { path: "MAIN.py", content: "print(2)" },
    ]);
    expect(dup.ok).toBe(false);

    const tooMany = Array.from({ length: STUDIO_MAX_FILES + 1 }, (_, idx) => ({
      path: `mod_${idx}.py`,
      content: "x = 1",
    }));
    expect(validateMultiFilePayload(tooMany).ok).toBe(false);

    const oversized = validateMultiFilePayload([
      { path: "grande.py", content: "a".repeat(STUDIO_MAX_TOTAL_BYTES + 10) },
    ]);
    expect(oversized.ok).toBe(false);

    const valid = validateMultiFilePayload([
      { path: "main.py", content: "import modulos.saludo" },
      { path: "modulos/saludo.py", content: "print('ok')" },
    ]);
    expect(valid.ok).toBe(true);
  });

  it("construye el árbol, detecta duplicados, renombra carpetas con hijos y elimina subárboles", () => {
    const ws = createWorkspaceFromTemplate("tpl-python-paquetes");
    expect(hasDuplicatePath(ws.files, "main.py")).toBe(true);
    expect(hasDuplicatePath(ws.files, "otro.py")).toBe(false);

    const tree = buildFileTree(ws.files);
    expect(tree[0]?.isFolder).toBe(true); // carpetas primero

    const renamed = renameNodePath(ws.files, "paquete", "nucleo", "2026-01-01T00:00:00Z");
    expect(renamed.some((f) => f.path === "nucleo/calculos.py")).toBe(true);
    expect(renamed.some((f) => f.path.startsWith("paquete/"))).toBe(false);

    const deleted = deleteNodePath(renamed, "nucleo");
    expect(deleted.some((f) => f.path.startsWith("nucleo"))).toBe(false);
  });
});

describe("CodePro Studio — Indexador de símbolos y autocompletado inteligente", () => {
  it("expone biblioteca estándar y snippets interactivos para Python 3.14, Java 25 y C# 14", () => {
    const pyLabels = getLanguageStdlibCompletions("python").map((c) => c.label);
    expect(pyLabels).toEqual(
      expect.arrayContaining(["print", "enumerate", "dataclasses", "pathlib", "def", "for", "try"]),
    );

    const javaLabels = getLanguageStdlibCompletions("java").map((c) => c.label);
    expect(javaLabels).toEqual(
      expect.arrayContaining(["IO.println", "IO.readln", "ArrayList", "Objects.equals", "main", "record"]),
    );

    const csLabels = getLanguageStdlibCompletions("csharp").map((c) => c.label);
    expect(csLabels).toEqual(
      expect.arrayContaining(["Console.WriteLine", "Select", "Where", "FirstOrDefault", "cw", "foreach", "record"]),
    );
  });

  it("indexa símbolos de múltiples archivos y los sugiere en cualquier pestaña abierta", async () => {
    const pyWs = createWorkspaceFromTemplate("tpl-python-paquetes");
    const symbols = indexWorkspaceSymbols(pyWs.files);
    const names = symbols.map((s) => s.name);
    expect(names).toEqual(
      expect.arrayContaining(["promedio_ponderado", "clasificar_nivel", "renderizar_boletin"]),
    );

    const source = createStudioCompletionSource("python", () => pyWs.files);
    const state = EditorState.create({ doc: "prom" });
    const ctx = new CompletionContext(state, 4, false);
    const result = await source(ctx);
    expect(result).not.toBeNull();
    expect(result?.options.some((opt) => opt.label === "promedio_ponderado")).toBe(true);

    // También verifica indexación en plantillas Java 25 y C# 14
    const javaWs = createWorkspaceFromTemplate("tpl-java25-multi");
    const javaSymbols = indexWorkspaceSymbols(javaWs.files).map((s) => s.name);
    expect(javaSymbols).toEqual(expect.arrayContaining(["Estudiante", "Evaluador", "calcularPromedio"]));

    const csWs = createWorkspaceFromTemplate("tpl-csharp14-multi");
    const csSymbols = indexWorkspaceSymbols(csWs.files).map((s) => s.name);
    expect(csSymbols).toEqual(expect.arrayContaining(["Estudiante", "Evaluador", "CalcularPromedio"]));
    expect(STUDIO_TEMPLATES).toHaveLength(3);
  });
});

describe("CodePro Studio — Esquema Zod retrocompatible de POST /api/execute", () => {
  it("acepta el contrato clásico de un solo archivo sin regresiones", () => {
    const parsed = executeBodySchema.safeParse({
      language: "java",
      code: 'void main() { IO.println("hola"); }',
      stdin: "",
    });
    expect(parsed.success).toBe(true);
  });

  it("acepta proyectos multi-archivo válidos y rechaza rutas peligrosas o entryFile inexistente", () => {
    const okMulti = executeBodySchema.safeParse({
      language: "csharp",
      entryFile: "Program.cs",
      files: [
        { path: "Program.cs", content: 'Console.WriteLine("ok");' },
        { path: "Modelos/Estudiante.cs", content: "public record Estudiante(string Nombre);" },
      ],
      stdin: "",
    });
    expect(okMulti.success).toBe(true);

    const badTraversal = executeBodySchema.safeParse({
      language: "java",
      entryFile: "Main.java",
      files: [
        { path: "Main.java", content: "void main() {}" },
        { path: "../hack.java", content: "class Hack {}" },
      ],
    });
    expect(badTraversal.success).toBe(false);

    const missingEntry = executeBodySchema.safeParse({
      language: "python",
      entryFile: "no_existe.py",
      files: [{ path: "main.py", content: "print(1)" }],
    });
    expect(missingEntry.success).toBe(false);
  });
});
