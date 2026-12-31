export type LanguageKey = "python" | "java" | "csharp";

export interface RoadmapLessonLink {
  slug: string;
  title: string;
  durationMin: number;
  language: LanguageKey;
  available: boolean;
}

export interface RoadmapSection {
  slug: string;
  title: string;
  lessons: RoadmapLessonLink[];
}

export interface RoadmapModule {
  code: string;
  slug: string;
  title: string;
  level: string;
  summary: string;
  competencies: string[];
  languages: LanguageKey[];
  sections: RoadmapSection[];
}

export const ROADMAP_MODULES: RoadmapModule[] = [
  {
    code: "M0",
    slug: "m0-pensamiento-computacional",
    title: "Pensamiento Computacional y Máquina Nocional",
    level: "Cero absoluto",
    summary:
      "Descompón problemas cotidianos en pasos precisos, visualiza la Pila y el Montón en memoria y construye tu primer algoritmo sin abrumarte con sintaxis.",
    competencies: ["Descomposición", "Pila vs. Montón", "Algoritmos paso a paso"],
    languages: ["python"],
    sections: [
      {
        slug: "s0-fundamentos-mentales",
        title: "Modelos mentales desde cero",
        lessons: [
          {
            slug: "pensamiento-computacional-y-descomposicion",
            title: "Pensamiento Computacional y Descomposición",
            durationMin: 14,
            language: "python",
            available: true,
          },
          {
            slug: "la-maquina-nocional-pila-y-monton",
            title: "La Máquina Nocional: Pila vs. Montón y Referencias",
            durationMin: 16,
            language: "python",
            available: true,
          },
          {
            slug: "primer-algoritmo-paso-a-paso-parsons",
            title: "Primer Algoritmo paso a paso (Problema de Parsons)",
            durationMin: 15,
            language: "python",
            available: true,
          },
        ],
      },
    ],
  },
  {
    code: "M1",
    slug: "m1-fundamentos-python-3-14",
    title: "Fundamentos en Python 3.14",
    level: "Inicial",
    summary:
      "Domina variables como etiquetas en memoria, decisiones booleanas, bucles con Subgoal Labeling y funciones limpias que retornan valores verificables.",
    competencies: ["Referencias y tipos", "Lógica booleana", "Bucles", "Funciones puras"],
    languages: ["python"],
    sections: [
      {
        slug: "s1-estado-y-flujo",
        title: "Estado, decisiones y repetición",
        lessons: [
          {
            slug: "variables-como-etiquetas",
            title: "Variables como etiquetas (rompiendo el mito de la caja)",
            durationMin: 15,
            language: "python",
            available: true,
          },
          {
            slug: "decisiones-if-elif-else-y-logica-booleana",
            title: "Decisiones con if / elif / else y lógica booleana",
            durationMin: 18,
            language: "python",
            available: true,
          },
          {
            slug: "bucles-for-vs-while-subgoal-labeling",
            title: "Bucles for vs. while con Subgoal Labeling",
            durationMin: 20,
            language: "python",
            available: true,
          },
          {
            slug: "funciones-return-vs-print-y-alcance",
            title: "Funciones: return vs. print, parámetros y alcance",
            durationMin: 20,
            language: "python",
            available: true,
          },
        ],
      },
    ],
  },
  {
    code: "M2",
    slug: "m2-datos-errores-pruebas-python",
    title: "Estructuras de Datos, Errores y Pruebas",
    level: "Base sólida",
    summary:
      "Modela colecciones reales con listas y diccionarios en memoria, controla excepciones sin ocultar fallos y escribe pruebas automáticas con pytest.",
    competencies: ["Listas y diccionarios", "Excepciones", "Pruebas unitarias pytest"],
    languages: ["python"],
    sections: [
      {
        slug: "s2-colecciones-y-calidad",
        title: "Colecciones en memoria y verificación",
        lessons: [
          {
            slug: "listas-y-diccionarios-en-memoria",
            title: "Listas y diccionarios en memoria",
            durationMin: 20,
            language: "python",
            available: true,
          },
          {
            slug: "manejo-de-errores-y-pruebas-pytest",
            title: "Manejo de errores y pruebas con pytest",
            durationMin: 22,
            language: "python",
            available: true,
          },
        ],
      },
    ],
  },
  {
    code: "M3",
    slug: "m3-puente-multi-lenguaje",
    title: "Puente Multi-Lenguaje: Python → Java 25 & C# 14",
    level: "Transferencia profesional",
    summary:
      "Transfiere tus modelos mentales de Python a Java 25 LTS (JEP 512) y C# 14 (.NET 10 LTS) evitando los Falsos Amigos que provocan bugs silenciosos.",
    competencies: ["Java 25 JEP 512", "C# 14 .NET 10", "Falsos Amigos (FCC)"],
    languages: ["python", "java", "csharp"],
    sections: [
      {
        slug: "s3-transferencia-semantica",
        title: "Equivalencias y Falsos Amigos",
        lessons: [
          {
            slug: "python-a-java-25-jep-512",
            title: "De Python 3.14 a Java 25 LTS (void main e IO.println)",
            durationMin: 22,
            language: "java",
            available: true,
          },
          {
            slug: "python-a-csharp-14-dotnet-10",
            title: "De Python 3.14 a C# 14 (.NET 10 y tipos valor/referencia)",
            durationMin: 22,
            language: "csharp",
            available: true,
          },
          {
            slug: "laboratorio-falsos-amigos-fcc",
            title: "Laboratorio de Falsos Amigos: /, ==, alcance y colecciones",
            durationMin: 25,
            language: "java",
            available: true,
          },
        ],
      },
    ],
  },
  {
    code: "M4",
    slug: "m4-poo-modelado-dominio",
    title: "Programación Orientada a Objetos y Dominio",
    level: "Intermedio",
    summary:
      "Diseña clases, records, interfaces y contratos claros aplicando encapsulación y composición sobre herencia en los tres lenguajes.",
    competencies: ["Encapsulación", "Interfaces y contratos", "Records / Dataclasses"],
    languages: ["python", "java", "csharp"],
    sections: [],
  },
  {
    code: "M5",
    slug: "m5-algoritmos-estructuras-avanzadas",
    title: "Algoritmos, Complejidad y Colecciones Avanzadas",
    level: "Intermedio",
    summary:
      "Analiza costo temporal y espacial (Big-O), árboles, pilas, colas, tablas hash y búsqueda eficiente con benchmarks reales.",
    competencies: ["Análisis Big-O", "Árboles y grafos", "Búsqueda y ordenamiento"],
    languages: ["python", "java", "csharp"],
    sections: [],
  },
  {
    code: "M6",
    slug: "m6-persistencia-apis-concurrencia",
    title: "APIs HTTP, Persistencia SQL y Asincronía",
    level: "Intermedio-Avanzado",
    summary:
      "Construye servicios robustos con async/await, hilos virtuales de Java 25, consultas parametrizadas SQL y pruebas de integración.",
    competencies: ["Async / Virtual Threads", "SQL seguro", "Diseño de APIs"],
    languages: ["python", "java", "csharp"],
    sections: [],
  },
  {
    code: "M7",
    slug: "m7-proyecto-capstone-certificacion",
    title: "Proyecto Capstone y Certificación Open Badges 3.0",
    level: "Profesional",
    summary:
      "Integra arquitectura limpia, suite de pruebas automatizadas y revisión técnica para emitir tu credencial criptográfica Ed25519 verificable.",
    competencies: ["Arquitectura limpia", "Testing integral", "Credencial OB 3.0"],
    languages: ["python", "java", "csharp"],
    sections: [],
  },
];

export const TRACK_METADATA = [
  {
    slug: "python-3-14",
    name: "Python 3.14",
    tagline: "Entrada sin fricción, pensamiento algorítmico y ciencia de datos/backend",
    accent: "python" as const,
    modulesCount: 8,
    lessonsReady: 9,
  },
  {
    slug: "java-25-lts",
    name: "Java 25 LTS (JEP 512)",
    tagline: "Tipado estático moderno, sintaxis compacta y sistemas empresariales robustos",
    accent: "java" as const,
    modulesCount: 5,
    lessonsReady: 2,
  },
  {
    slug: "csharp-14-dotnet-10",
    name: "C# 14 (.NET 10 LTS)",
    tagline: "Tipos valor/referencia claros, APIs cloud y alto rendimiento en .NET 10",
    accent: "csharp" as const,
    modulesCount: 5,
    lessonsReady: 1,
  },
];
