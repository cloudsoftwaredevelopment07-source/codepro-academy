import type { Language } from "@/content/schemas";
import type { StudioFileNode, StudioWorkspace } from "@/lib/studio/types";

export interface StudioTemplate {
  id: string;
  name: string;
  language: Language;
  badge: string;
  description: string;
  entryFile: string;
  files: Array<{ path: string; isFolder: boolean; content: string }>;
}

export const STUDIO_TEMPLATES: StudioTemplate[] = [
  {
    id: "tpl-python-paquetes",
    name: "Proyecto Python con paquetes",
    language: "python",
    badge: "Python 3.14 · Pyodide",
    description:
      "Estructura modular con paquete propio (`paquete/`), lectura de archivo JSON con `open(...)` y ejecución instantánea en el navegador.",
    entryFile: "main.py",
    files: [
      { path: "paquete", isFolder: true, content: "" },
      { path: "datos", isFolder: true, content: "" },
      {
        path: "main.py",
        isFolder: false,
        content: `import json
from pathlib import Path
from paquete.calculos import promedio_ponderado, clasificar_nivel
from paquete.formato import renderizar_boletin


def ejecutar_reporte() -> None:
    ruta_datos = Path("datos/estudiantes.json")
    with open(ruta_datos, encoding="utf-8") as archivo:
        estudiantes = json.load(archivo)

    print("=== Reporte Académico CodePro Studio (Python 3.14) ===")
    for est in estudiantes:
        promedio = promedio_ponderado(est["notas"])
        nivel = clasificar_nivel(promedio)
        print(renderizar_boletin(est["nombre"], promedio, nivel))


if __name__ == "__main__":
    ejecutar_reporte()
`,
      },
      {
        path: "paquete/__init__.py",
        isFolder: false,
        content: `"""Paquete modular de ejemplo para CodePro Studio."""
`,
      },
      {
        path: "paquete/calculos.py",
        isFolder: false,
        content: `def promedio_ponderado(notas: list[float]) -> float:
    """Calcula el promedio redondeado a 2 decimales."""
    if not notas:
        return 0.0
    return round(sum(notas) / len(notas), 2)


def clasificar_nivel(promedio: float) -> str:
    if promedio >= 90:
        return "Sobresaliente"
    if promedio >= 75:
        return "Aprobado"
    return "En progreso"
`,
      },
      {
        path: "paquete/formato.py",
        isFolder: false,
        content: `def renderizar_boletin(nombre: str, promedio: float, nivel: str) -> str:
    return f"• {nombre:<18} | Promedio: {promedio:>5.2f} | Nivel: {nivel}"
`,
      },
      {
        path: "datos/estudiantes.json",
        isFolder: false,
        content: `[
  { "nombre": "Ana Morales", "notas": [95, 92, 96] },
  { "nombre": "Luis Herrera", "notas": [82, 78, 86] },
  { "nombre": "Sofía Delgado", "notas": [90, 88, 93] }
]
`,
      },
    ],
  },
  {
    id: "tpl-java25-multi",
    name: "Proyecto Java 25 multi-archivo",
    language: "java",
    badge: "Java 25 LTS · JEP 512",
    description:
      "Proyecto estructurado con `record` inmutable en `modelo/`, lógica de servicio en `servicio/` y punto de entrada compacto JEP 512.",
    entryFile: "Main.java",
    files: [
      { path: "modelo", isFolder: true, content: "" },
      { path: "servicio", isFolder: true, content: "" },
      {
        path: "Main.java",
        isFolder: false,
        content: `import java.util.List;
import modelo.Estudiante;
import servicio.Evaluador;

void main() {
    var grupo = List.of(
        new Estudiante("Ana Morales", List.of(95.0, 92.0, 96.0)),
        new Estudiante("Carlos Mejía", List.of(80.0, 84.0, 88.0))
    );

    var evaluador = new Evaluador();
    IO.println("=== Reporte Java 25 LTS (JEP 512) ===");
    for (var estudiante : grupo) {
        double prom = evaluador.calcularPromedio(estudiante);
        String estado = evaluador.clasificar(prom);
        IO.println("• " + estudiante.nombre() + " | Promedio: " + prom + " | " + estado);
    }
}
`,
      },
      {
        path: "modelo/Estudiante.java",
        isFolder: false,
        content: `package modelo;

import java.util.List;

public record Estudiante(String nombre, List<Double> notas) {}
`,
      },
      {
        path: "servicio/Evaluador.java",
        isFolder: false,
        content: `package servicio;

import modelo.Estudiante;

public class Evaluador {
    public double calcularPromedio(Estudiante estudiante) {
        if (estudiante.notas().isEmpty()) {
            return 0.0;
        }
        double suma = 0.0;
        for (double nota : estudiante.notas()) {
            suma += nota;
        }
        return Math.round((suma / estudiante.notas().size()) * 100.0) / 100.0;
    }

    public String clasificar(double promedio) {
        if (promedio >= 90.0) return "Sobresaliente";
        if (promedio >= 75.0) return "Aprobado";
        return "Refuerzo";
    }
}
`,
      },
      {
        path: "README.md",
        isFolder: false,
        content: `# Proyecto Java 25 LTS Multi-Archivo

- \`Main.java\`: punto de entrada compacto JEP 512 (\`void main()\` e \`IO.println\`).
- \`modelo/Estudiante.java\`: \`record\` inmutable con datos del estudiante.
- \`servicio/Evaluador.java\`: cálculo de promedios sin división entera silenciosa.
`,
      },
    ],
  },
  {
    id: "tpl-csharp14-multi",
    name: "Proyecto C# 14 multi-archivo",
    language: "csharp",
    badge: "C# 14 · .NET 10",
    description:
      "Aplicación modular con top-level statements, `record` de dominio en `Modelos/`, servicio con LINQ en `Servicios/` y expresiones `switch`.",
    entryFile: "Program.cs",
    files: [
      { path: "Modelos", isFolder: true, content: "" },
      { path: "Servicios", isFolder: true, content: "" },
      {
        path: "Program.cs",
        isFolder: false,
        content: `using CodePro.Modelos;
using CodePro.Servicios;

var estudiantes = new List<Estudiante>
{
    new("Ana Morales", [95, 92, 96]),
    new("Diego Castro", [81, 85, 89]),
    new("Valeria Ortiz", [72, 76, 74]),
};

Console.WriteLine("=== Reporte C# 14 (.NET 10) ===");
foreach (var resumen in Evaluador.GenerarResumenes(estudiantes))
{
    Console.WriteLine(resumen);
}
`,
      },
      {
        path: "Modelos/Estudiante.cs",
        isFolder: false,
        content: `namespace CodePro.Modelos;

public record Estudiante(string Nombre, List<double> Notas);
`,
      },
      {
        path: "Servicios/Evaluador.cs",
        isFolder: false,
        content: `namespace CodePro.Servicios;

using CodePro.Modelos;

public static class Evaluador
{
    public static double CalcularPromedio(Estudiante estudiante) =>
        estudiante.Notas.Count == 0
            ? 0.0
            : Math.Round(estudiante.Notas.Average(), 2);

    public static string Clasificar(double promedio) =>
        promedio switch
        {
            >= 90 => "Sobresaliente",
            >= 75 => "Aprobado",
            _ => "Refuerzo",
        };

    public static IEnumerable<string> GenerarResumenes(IEnumerable<Estudiante> grupo) =>
        grupo
            .OrderByDescending(CalcularPromedio)
            .Select(e =>
            {
                var prom = CalcularPromedio(e);
                return $"• {e.Nombre,-16} | Promedio: {prom:F2} | Nivel: {Clasificar(prom)}";
            });
}
`,
      },
      {
        path: "README.md",
        isFolder: false,
        content: `# Proyecto C# 14 (.NET 10) Multi-Archivo

- \`Program.cs\`: top-level statements limpios sin ceremonia de clase \`Program\`.
- \`Modelos/Estudiante.cs\`: \`record\` inmutable con expresiones de colección \`[...]\`.
- \`Servicios/Evaluador.cs\`: pipeline LINQ (\`OrderByDescending\`, \`Select\`) y \`switch\`.
`,
      },
    ],
  },
];

function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function createWorkspaceFromTemplate(
  templateId: string,
  customName?: string,
  options?: { deterministicId?: string; deterministicTimestamp?: string },
): StudioWorkspace {
  const tpl =
    STUDIO_TEMPLATES.find((item) => item.id === templateId) ?? STUDIO_TEMPLATES[0]!;
  const now = options?.deterministicTimestamp ?? new Date().toISOString();
  const files: StudioFileNode[] = tpl.files.map((item) => ({
    path: item.path,
    isFolder: item.isFolder,
    content: item.content,
    updatedAt: now,
  }));

  return {
    id: options?.deterministicId ?? generateUuid(),
    name: customName?.trim() || tpl.name,
    language: tpl.language,
    entryFile: tpl.entryFile,
    files,
    createdAt: now,
    updatedAt: now,
  };
}
