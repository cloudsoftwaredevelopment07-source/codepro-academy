import type { CurriculumModule, Track } from "@/content/schemas";

export const TRACKS: Track[] = [
  {
    slug: "python-3-14",
    name: "Python 3.14",
    language: "python",
    badgeLabel: "Python 3.14",
    tagline: "Entrada sin fricción, pensamiento algorítmico y pruebas con pytest",
    description:
      "Ruta base para aprender programación desde cero absoluto sin ruido sintáctico, ejecutando código al instante en el navegador y dominando modelos mentales transferibles.",
  },
  {
    slug: "java-25-lts",
    name: "Java 25 LTS (JEP 512)",
    language: "java",
    badgeLabel: "Java 25 LTS",
    tagline: "Tipado estático moderno, sintaxis compacta JEP 512 y backend sólido",
    description:
      "Transfiere tus modelos de Python a Java 25 LTS usando void main() e IO.println() sin burocracia inicial, evitando los falsos amigos de división entera e igualdad en strings.",
  },
  {
    slug: "csharp-14-dotnet-10",
    name: "C# 14 (.NET 10 LTS)",
    language: "csharp",
    badgeLabel: "C# 14",
    tagline: "Tipos valor/referencia claros, pattern matching y servicios .NET 10",
    description:
      "Domina top-level statements, structs vs. clases, interpolación de cadenas y colecciones genéricas de alto rendimiento en el ecosistema .NET 10 LTS.",
  },
];

export const MODULES: CurriculumModule[] = [
  {
    code: "M0",
    slug: "m0-pensamiento-computacional",
    order: 0,
    title: "Pensamiento Computacional y Máquina Nocional",
    level: "Cero absoluto",
    summary:
      "Descompón problemas cotidianos en pasos verificables, visualiza la Pila y el Montón en memoria y construye tu primer algoritmo paso a paso con Problemas de Parsons.",
    competencies: ["Descomposición", "Máquina nocional", "Pila vs. Montón", "Algoritmos"],
    languages: ["python"],
    trackSlugs: ["python-3-14"],
    sections: [
      {
        slug: "s0-fundamentos-mentales",
        title: "Modelos mentales desde cero",
        description:
          "Antes de memorizar comandos, construye el mapa mental exacto de cómo piensa y ejecuta instrucciones una computadora.",
        lessonSlugs: [
          "pensamiento-computacional-y-descomposicion",
          "la-maquina-nocional-pila-y-monton",
          "primer-algoritmo-paso-a-paso-parsons",
        ],
      },
    ],
  },
  {
    code: "M1",
    slug: "m1-fundamentos-python-3-14",
    order: 1,
    title: "Fundamentos en Python 3.14",
    level: "Inicial",
    summary:
      "Domina variables como etiquetas en memoria, decisiones booleanas, bucles for/while con Subgoal Labeling y funciones limpias que retornan valores comprobables.",
    competencies: [
      "Variables y referencias",
      "Condicionales y booleanos",
      "Bucles con Subgoal Labeling",
      "Funciones (return vs. print)",
    ],
    languages: ["python"],
    trackSlugs: ["python-3-14"],
    sections: [
      {
        slug: "s1-estado-y-flujo",
        title: "Estado, decisiones, ciclos y funciones",
        description:
          "Cuatro pilares universales presentes en prácticamente todo lenguaje de programación moderno.",
        lessonSlugs: [
          "variables-como-etiquetas",
          "decisiones-if-elif-else-y-logica-booleana",
          "bucles-for-vs-while-subgoal-labeling",
          "funciones-return-vs-print-y-alcance",
        ],
      },
    ],
  },
  {
    code: "M2",
    slug: "m2-datos-errores-pruebas-python",
    order: 2,
    title: "Estructuras de Datos, Errores y Pruebas",
    level: "Base sólida",
    summary:
      "Modela colecciones reales con listas y diccionarios en memoria, controla excepciones con precisión y valida tus soluciones con pruebas automatizadas pytest.",
    competencies: ["Listas y diccionarios", "Manejo de excepciones", "Pruebas unitarias pytest"],
    languages: ["python"],
    trackSlugs: ["python-3-14"],
    sections: [
      {
        slug: "s2-colecciones-y-calidad",
        title: "Colecciones en memoria y verificación",
        description:
          "Aprende a estructurar datos complejos en memoria y proteger tu código frente a errores reales.",
        lessonSlugs: [
          "listas-y-diccionarios-en-memoria",
          "manejo-de-errores-y-pruebas-pytest",
        ],
      },
    ],
  },
  {
    code: "M3",
    slug: "m3-puente-multi-lenguaje",
    order: 3,
    title: "Puente Multi-Lenguaje: Python → Java 25 & C# 14",
    level: "Transferencia profesional",
    summary:
      "Transfiere tus modelos mentales de Python 3.14 a Java 25 LTS (JEP 512) y C# 14 (.NET 10) neutralizando los Falsos Amigos que causan bugs silenciosos.",
    competencies: [
      "Java 25 LTS (JEP 512)",
      "C# 14 (.NET 10 LTS)",
      "Tipos valor vs. referencia",
      "Falsos Amigos (FCC)",
    ],
    languages: ["python", "java", "csharp"],
    trackSlugs: ["python-3-14", "java-25-lts", "csharp-14-dotnet-10"],
    sections: [
      {
        slug: "s3-transferencia-semantica",
        title: "Transferencia semántica y Falsos Amigos",
        description:
          "Mismo problema, tres ecosistemas modernos: descubre qué cambia realmente bajo el capó.",
        lessonSlugs: [
          "python-a-java-25-jep-512",
          "python-a-csharp-14-dotnet-10",
          "laboratorio-falsos-amigos-fcc",
        ],
      },
    ],
  },
  {
    code: "M4",
    slug: "m4-poo-modelado-dominio",
    order: 4,
    title: "Programación Orientada a Objetos y Dominio",
    level: "Intermedio",
    summary:
      "Modela entidades de negocio con dataclasses/records, encapsulación, interfaces y composición sobre herencia en Python, Java y C#.",
    competencies: ["Encapsulación", "Records y contratos", "Composición"],
    languages: ["python", "java", "csharp"],
    trackSlugs: ["python-3-14", "java-25-lts", "csharp-14-dotnet-10"],
    sections: [],
  },
  {
    code: "M5",
    slug: "m5-algoritmos-estructuras-avanzadas",
    order: 5,
    title: "Algoritmos, Complejidad y Estructuras Avanzadas",
    level: "Intermedio",
    summary:
      "Evalúa complejidad Big-O, pilas, colas, árboles binarios, grafos y búsquedas eficientes comparando tiempos reales.",
    competencies: ["Complejidad Big-O", "Árboles y grafos", "Búsqueda y ordenamiento"],
    languages: ["python", "java", "csharp"],
    trackSlugs: ["python-3-14", "java-25-lts", "csharp-14-dotnet-10"],
    sections: [],
  },
  {
    code: "M6",
    slug: "m6-persistencia-apis-concurrencia",
    order: 6,
    title: "APIs HTTP, Persistencia SQL y Asincronía",
    level: "Intermedio-Avanzado",
    summary:
      "Construye backends concurrentes con async/await, Virtual Threads de Java 25, consultas parametrizadas SQL y pruebas de integración.",
    competencies: ["Asincronía", "SQL seguro", "Arquitectura HTTP"],
    languages: ["python", "java", "csharp"],
    trackSlugs: ["python-3-14", "java-25-lts", "csharp-14-dotnet-10"],
    sections: [],
  },
  {
    code: "M7",
    slug: "m7-proyecto-capstone-certificacion",
    order: 7,
    title: "Proyecto Capstone y Certificación Open Badges 3.0",
    level: "Profesional",
    summary:
      "Integra arquitectura limpia, cobertura de pruebas y revisión técnica para emitir tu credencial criptográfica Open Badges 3.0 verificable.",
    competencies: ["Capstone end-to-end", "Pruebas automatizadas", "Insignia OB 3.0"],
    languages: ["python", "java", "csharp"],
    trackSlugs: ["python-3-14", "java-25-lts", "csharp-14-dotnet-10"],
    sections: [],
  },
];
