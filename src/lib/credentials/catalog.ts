export interface CompetencyAlignment {
  type: ["Alignment"];
  targetName: string;
  targetUrl: string;
  targetCode: string;
  targetFramework: string;
  targetDescription: string;
}

export interface BadgeTemplate {
  slug: string;
  name: string;
  shortName: string;
  level: string;
  description: string;
  criteriaNarrative: string;
  requiredLessonSlugs: string[];
  accentHex: string;
  alignments: CompetencyAlignment[];
}

export const DEMO_CREDENTIAL_CODE = "demo-ob3-python-fundamentos";

export const BADGE_TEMPLATES: BadgeTemplate[] = [
  {
    slug: "ob3-python-fundamentos",
    name: "Fundamentos de Ingeniería en Python 3.14",
    shortName: "Python 3.14 Fundamentos",
    level: "Fundamentos · PROG N2",
    description:
      "Acredita dominio de descomposición algorítmica, máquina nocional (Pila/Montón), variables como referencias, control de flujo booleano, funciones puras, colecciones y pruebas unitarias con pytest.",
    criteriaNarrative:
      "Completar satisfactoriamente las lecciones de M0, M1 y M2 con ejercicios prácticos verificados.",
    requiredLessonSlugs: [
      "pensamiento-computacional-y-descomposicion",
      "la-maquina-nocional-pila-y-monton",
      "primer-algoritmo-paso-a-paso-parsons",
      "variables-como-etiquetas",
      "decisiones-if-elif-else-y-logica-booleana",
      "bucles-for-vs-while-subgoal-labeling",
      "funciones-return-vs-print-y-alcance",
      "listas-y-diccionarios-en-memoria",
      "manejo-de-errores-y-pruebas-pytest",
    ],
    accentHex: "#3B82F6",
    alignments: [
      {
        type: ["Alignment"],
        targetName: "SFIA 9 — Programming/software development (PROG Nivel 2)",
        targetUrl: "https://sfia-online.org/en/sfia-9/skills/programming-software-development",
        targetCode: "PROG-L2",
        targetFramework: "SFIA 9",
        targetDescription:
          "Diseña, codifica, verifica y documenta componentes de software siguiendo estándares de calidad y pruebas.",
      },
      {
        type: ["Alignment"],
        targetName: "ACM/IEEE CS2023 — Software Development Fundamentals (SDF)",
        targetUrl: "https://csed.acm.org/",
        targetCode: "CS2023-SDF",
        targetFramework: "ACM/IEEE CS2023",
        targetDescription:
          "Algoritmos fundamentales, modelos de memoria, estructuras de datos básicas y pruebas.",
      },
      {
        type: ["Alignment"],
        targetName: "DigComp 3.0 — 3.4 Programming",
        targetUrl: "https://joint-research-centre.ec.europa.eu/digcomp_en",
        targetCode: "DigComp-3.4",
        targetFramework: "DigComp 3.0",
        targetDescription:
          "Planifica y desarrolla secuencias de instrucciones comprensibles para resolver problemas computacionales.",
      },
    ],
  },
  {
    slug: "ob3-puente-multilenguaje",
    name: "Especialista Puente Multi-Lenguaje: Python → Java 25 & C# 14",
    shortName: "Puente Py · Java 25 · C# 14",
    level: "Intermedio · PROG N3",
    description:
      "Certifica transferencia semántica rigurosa entre Python 3.14, Java 25 LTS (JEP 512) y C# 14 (.NET 10), incluyendo dominio de tipos valor/referencia e inmunidad frente a Falsos Amigos.",
    criteriaNarrative:
      "Completar todas las lecciones del Módulo M3 y superar el Laboratorio de Falsos Amigos (FCC).",
    requiredLessonSlugs: [
      "python-a-java-25-jep-512",
      "python-a-csharp-14-dotnet-10",
      "laboratorio-falsos-amigos-fcc",
    ],
    accentHex: "#10B981",
    alignments: [
      {
        type: ["Alignment"],
        targetName: "SFIA 9 — Programming/software development (PROG Nivel 3)",
        targetUrl: "https://sfia-online.org/en/sfia-9/skills/programming-software-development",
        targetCode: "PROG-L3",
        targetFramework: "SFIA 9",
        targetDescription:
          "Aplica tipado estático, transferencia entre ecosistemas y diagnóstico determinista en sistemas multi-lenguaje.",
      },
      {
        type: ["Alignment"],
        targetName: "ACM/IEEE CS2023 — Programming Languages (PL)",
        targetUrl: "https://csed.acm.org/",
        targetCode: "CS2023-PL",
        targetFramework: "ACM/IEEE CS2023",
        targetDescription:
          "Sistemas de tipos estáticos y dinámicos, alcance léxico, semántica de valor y referencia.",
      },
      {
        type: ["Alignment"],
        targetName: "DigComp 3.0 — 5.1 Solving technical problems",
        targetUrl: "https://joint-research-centre.ec.europa.eu/digcomp_en",
        targetCode: "DigComp-5.1",
        targetFramework: "DigComp 3.0",
        targetDescription:
          "Identifica y resuelve fallos técnicos en múltiples entornos de programación.",
      },
    ],
  },
];

export const BADGE_TEMPLATES_BY_SLUG: Record<string, BadgeTemplate> = Object.fromEntries(
  BADGE_TEMPLATES.map((tpl) => [tpl.slug, tpl]),
);
