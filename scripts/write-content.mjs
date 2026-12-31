#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const curriculumDir = join(root, "src/content/curriculum");
mkdirSync(curriculumDir, { recursive: true });

const tracks = [
  {
    id: "trk-python",
    slug: "python-3-14",
    title: "Tronco Python 3.14",
    description:
      "Ruta principal desde cero: pensamiento computacional, sintaxis de Python 3.14, estructuras de datos, funciones y laboratorios calificados.",
    language: "python",
    orderIndex: 1,
  },
  {
    id: "trk-java",
    slug: "java-25",
    title: "Puente y especialización Java 25 LTS",
    description:
      "Transferencia desde Python hacia Java 25, con archivos fuente compactos JEP 512, tipado estático y pruebas JUnit 5.",
    language: "java",
    orderIndex: 2,
  },
  {
    id: "trk-csharp",
    slug: "csharp-14",
    title: "Puente y especialización C# 14 / .NET 10",
    description:
      "Transferencia hacia C# 14 sobre .NET 10 LTS, instrucciones de nivel superior, colecciones tipadas y pruebas xUnit.",
    language: "csharp",
    orderIndex: 3,
  },
];

const modules = [
  {
    id: "mod-m0",
    trackSlug: "python-3-14",
    code: "M0",
    slug: "m0-pensamiento-computacional",
    title: "Pensamiento computacional y máquina nocional",
    level: "inicial",
    digcompRef: "DigComp 3.0 · Área 3.4 Programación",
    cs2023Ref: "CS2023 SDF Fundamentals",
    sfiaRef: "SFIA 9 PROG nivel 2",
    orderIndex: 0,
    summary:
      "Descomponer problemas, seguir el estado de un programa y distinguir pila de llamadas y montón de objetos.",
  },
  {
    id: "mod-m1",
    trackSlug: "python-3-14",
    code: "M1",
    slug: "m1-fundamentos-python",
    title: "Fundamentos de Python 3.14",
    level: "inicial",
    digcompRef: "DigComp 3.0 · Área 3.4 Programación",
    cs2023Ref: "CS2023 SDF Language Basics",
    sfiaRef: "SFIA 9 PROG nivel 2",
    orderIndex: 1,
    summary:
      "Variables como referencias, condicionales, bucles y funciones con retorno frente a impresión.",
  },
  {
    id: "mod-m2",
    trackSlug: "python-3-14",
    code: "M2",
    slug: "m2-estructuras-python",
    title: "Estructuras de datos en Python",
    level: "intermedio",
    digcompRef: "DigComp 3.0 · Área 3.4 Programación",
    cs2023Ref: "CS2023 AL Foundational Data Structures",
    sfiaRef: "SFIA 9 PROG nivel 2",
    orderIndex: 2,
    summary:
      "Listas, diccionarios y recorridos para modelar colecciones reales sin perder de vista la mutabilidad.",
  },
  {
    id: "mod-m3-py",
    trackSlug: "python-3-14",
    code: "M3",
    slug: "m3-puente-multilenguaje",
    title: "Puente de transferencia multi-lenguaje",
    level: "intermedio",
    digcompRef: "DigComp 3.0 · Área 3.4 Programación",
    cs2023Ref: "CS2023 FPL Language Translation",
    sfiaRef: "SFIA 9 PROG nivel 3",
    orderIndex: 3,
    summary:
      "Comparar Python 3.14, Java 25 y C# 14 con tarjetas de falsos amigos y laboratorios equivalentes.",
  },
  {
    id: "mod-m3-java",
    trackSlug: "java-25",
    code: "M3",
    slug: "m3-puente-java",
    title: "Puente hacia Java 25 LTS",
    level: "intermedio",
    digcompRef: "DigComp 3.0 · Área 3.4 Programación",
    cs2023Ref: "CS2023 FPL Language Translation",
    sfiaRef: "SFIA 9 PROG nivel 3",
    orderIndex: 3,
    summary:
      "Pasar de Python a Java 25 usando void main(), IO.println y el modelo de tipos estáticos.",
  },
  {
    id: "mod-m3-cs",
    trackSlug: "csharp-14",
    code: "M3",
    slug: "m3-puente-csharp",
    title: "Puente hacia C# 14 / .NET 10",
    level: "intermedio",
    digcompRef: "DigComp 3.0 · Área 3.4 Programación",
    cs2023Ref: "CS2023 FPL Language Translation",
    sfiaRef: "SFIA 9 PROG nivel 3",
    orderIndex: 3,
    summary:
      "Pasar de Python a C# 14 con instrucciones de nivel superior, tipos explícitos y colecciones genéricas.",
  },
  {
    id: "mod-m4",
    trackSlug: "python-3-14",
    code: "M4",
    slug: "m4-objetos",
    title: "Objetos, clases y encapsulación",
    level: "intermedio",
    digcompRef: "DigComp 3.0 · Área 3.4 Programación",
    cs2023Ref: "CS2023 SDF Object Orientation",
    sfiaRef: "SFIA 9 SWDN nivel 2",
    orderIndex: 4,
    summary:
      "Modelar entidades con clases, distinguir objeto de clase y proteger el estado interno.",
  },
  {
    id: "mod-m5",
    trackSlug: "python-3-14",
    code: "M5",
    slug: "m5-pruebas",
    title: "Pruebas y calidad del código",
    level: "intermedio",
    digcompRef: "DigComp 3.0 · Área 3.4 Programación",
    cs2023Ref: "CS2023 SE Testing",
    sfiaRef: "SFIA 9 TEST nivel 2",
    orderIndex: 5,
    summary:
      "Escribir pruebas unitarias, leer fallos y usar el reporte estructurado como evidencia de corrección.",
  },
  {
    id: "mod-m6",
    trackSlug: "java-25",
    code: "M6",
    slug: "m6-diseno-java",
    title: "Diseño de software en Java 25",
    level: "intermedio-avanzado",
    digcompRef: "DigComp 3.0 · Área 3.4 Programación",
    cs2023Ref: "CS2023 SE Design",
    sfiaRef: "SFIA 9 SWDN nivel 2",
    orderIndex: 6,
    summary:
      "Interfaces, contratos y organización de tipos en Java 25 para programas que crecen con seguridad.",
  },
  {
    id: "mod-m7",
    trackSlug: "csharp-14",
    code: "M7",
    slug: "m7-proyecto-csharp",
    title: "Proyecto integrador en C# 14",
    level: "intermedio-avanzado",
    digcompRef: "DigComp 3.0 · Área 3.4 Programación",
    cs2023Ref: "CS2023 SE Construction",
    sfiaRef: "SFIA 9 PROG nivel 3",
    orderIndex: 7,
    summary:
      "Integrar colecciones, funciones y pruebas xUnit en un programa C# 14 pequeño pero completo.",
  },
];

function wave(simple, technical, transfer) {
  return [
    {
      id: "w1",
      label: "Descenso a lo concreto",
      direction: "descenso",
      text: simple,
    },
    {
      id: "w2",
      label: "Meseta técnica",
      direction: "meseta",
      text: technical,
    },
    {
      id: "w3",
      label: "Ascenso a la transferencia",
      direction: "ascenso",
      text: transfer,
    },
  ];
}

function lesson(partial) {
  return {
    estimatedMinutes: 25,
    falseFriends: [],
    subgoals: [],
    glossarySlugs: [],
    starterCode: {},
    ...partial,
  };
}

const lessons = [
  lesson({
    id: "les-m0-1",
    moduleSlug: "m0-pensamiento-computacional",
    slug: "algoritmo-y-descomposicion",
    title: "Algoritmo y descomposición",
    primaryLanguage: "python",
    orderIndex: 1,
    glossarySlugs: ["algoritmo", "funcion"],
    semanticWave: wave(
      "Imagina que preparas un fresco de cacao. No dices solo «haz el fresco»: separas hervir el agua, disolver el cacao y servir. Esa lista ordenada de pasos es un algoritmo.",
      "En programación, un algoritmo es una secuencia finita de instrucciones precisas. Descomponer significa partir un problema grande en subtareas con entradas y salidas claras, de modo que cada paso se pueda probar.",
      "Cuando más adelante escribas funciones en Python, Java o C#, cada función será una pieza de esa descomposición. Si un paso no se puede explicar con datos de entrada y un resultado, todavía no está listo para codificarse.",
    ),
    primm: {
      predict: {
        prompt:
          "Lee el algoritmo en Python. ¿Qué imprimirá si seguimos los pasos en orden, sin saltarnos ninguno?",
        language: "python",
        starterCode:
          "pasos = ['hervir agua', 'disolver cacao', 'servir']\nfor paso in pasos:\n    print(paso)\nprint('listo')",
      },
      run: {
        instructions:
          "Ejecuta el programa y compara la salida con tu predicción. Fíjate en que el orden de la lista es el orden del algoritmo.",
      },
      investigate: {
        questions: [
          "¿Qué pasaría si intercambias 'servir' y 'hervir agua'?",
          "¿Por qué print('listo') queda fuera del bucle?",
        ],
        parsons: {
          prompt: "Ordena los pasos para preparar el fresco y anunciar que está listo.",
          lines: [
            { id: "a", text: "print('hervir agua')", indent: 0 },
            { id: "b", text: "print('disolver cacao')", indent: 0 },
            { id: "c", text: "print('servir')", indent: 0 },
            { id: "d", text: "print('listo')", indent: 0 },
            { id: "x", text: "print('beber antes de servir')", indent: 0, distractor: true },
          ],
          solutionIds: ["a", "b", "c", "d"],
        },
      },
      modify: {
        challenges: [
          "Añade el paso 'endulzar' antes de servir.",
          "Haz que el programa numere cada paso empezando en 1.",
        ],
      },
      make: {
        prompt:
          "Escribe un algoritmo en Python que describa cómo registrarte en CodePro Academy: abrir la página, completar el formulario, aceptar el consentimiento y entrar al panel.",
      },
    },
    starterCode: {
      python:
        "pasos = ['hervir agua', 'disolver cacao', 'servir']\nfor paso in pasos:\n    print(paso)\nprint('listo')",
    },
    subgoals: [
      "Identificar el problema",
      "Partirlo en pasos",
      "Ordenar los pasos",
      "Comprobar el resultado",
    ],
  }),
  lesson({
    id: "les-m0-2",
    moduleSlug: "m0-pensamiento-computacional",
    slug: "maquina-nocional-pila-monton",
    title: "La máquina nocional: pila y montón",
    primaryLanguage: "python",
    orderIndex: 2,
    glossarySlugs: ["pila-stack", "monton-heap", "referencia", "variable"],
    semanticWave: wave(
      "Piensa en un escritorio con una bandeja de papeles en curso y un archivador de carpetas. La bandeja es la pila: ahí están los nombres que usas ahora. El archivador es el montón: ahí viven los objetos grandes.",
      "La pila de llamadas guarda marcos de función y nombres locales. El montón guarda objetos como listas y diccionarios. Una variable no es una caja con el valor dentro: es un nombre que apunta a un objeto.",
      "Este modelo explica por qué dos nombres pueden modificar la misma lista y por qué al terminar una función desaparecen sus nombres locales, aunque el objeto pueda seguir vivo si alguien más lo referencia.",
    ),
    primm: {
      predict: {
        prompt: "¿Qué imprimirá este programa y cuántos objetos lista existen en el montón?",
        language: "python",
        starterCode: "notas = [10, 9]\notras = notas\notras.append(8)\nprint(notas)\nprint(otras)",
      },
      run: {
        instructions:
          "Ejecuta el código. Observa que notas y otras muestran la misma lista porque ambas referencias apuntan al mismo objeto.",
      },
      investigate: {
        questions: [
          "¿notas y otras son dos listas o dos nombres de la misma lista?",
          "Si escribes otras = [1, 2], ¿cambia notas?",
        ],
      },
      modify: {
        challenges: [
          "Crea una copia real con notas.copy() y demuestra que append ya no afecta a notas.",
        ],
      },
      make: {
        prompt:
          "Escribe un programa que muestre la diferencia entre asignar una lista y copiarla, imprimiendo ambos nombres después de mutar solo uno.",
      },
    },
    starterCode: {
      python: "notas = [10, 9]\notras = notas\notras.append(8)\nprint(notas)\nprint(otras)",
    },
  }),
  lesson({
    id: "les-m0-3",
    moduleSlug: "m0-pensamiento-computacional",
    slug: "primer-programa-parsons",
    title: "Primer programa con problema de Parsons",
    primaryLanguage: "python",
    orderIndex: 3,
    glossarySlugs: ["algoritmo", "retorno-vs-impresion"],
    semanticWave: wave(
      "Un programa mínimo es como una receta de una sola línea: pide un dato, transfórmalo y muestra el resultado. Primero ordenamos las líneas; después las escribimos.",
      "En Python 3.14, print muestra un valor y input lee texto. Un problema de Parsons te da las líneas mezcladas para que practiques el orden y la indentación antes de teclear desde cero.",
      "Cuando pases a Java o C#, el mismo algoritmo existirá con otra sintaxis, pero el orden lógico —leer, calcular, mostrar— se mantiene.",
    ),
    primm: {
      predict: {
        prompt: "Si la persona escribe 4, ¿qué debería imprimir un programa que calcula el doble?",
        language: "python",
        starterCode: "texto = input('Número: ')\nnumero = int(texto)\nprint(numero * 2)",
      },
      run: {
        instructions:
          "Usa el panel de datos de entrada, escribe 4 y ejecuta. Comprueba que la salida es 8.",
      },
      investigate: {
        questions: [
          "¿Por qué convertimos el texto de input con int()?",
          "¿Qué error aparece si la persona escribe 'hola'?",
        ],
        parsons: {
          prompt: "Ordena el primer programa que lee un número y muestra el doble.",
          lines: [
            { id: "a", text: "texto = input('Número: ')", indent: 0 },
            { id: "b", text: "numero = int(texto)", indent: 0 },
            { id: "c", text: "print(numero * 2)", indent: 0 },
            { id: "x", text: "print(texto * 2)", indent: 0, distractor: true },
          ],
          solutionIds: ["a", "b", "c"],
        },
      },
      modify: {
        challenges: ["Cambia el programa para mostrar el triple.", "Añade un mensaje antes del resultado."],
      },
      make: {
        prompt: "Escribe un programa que lea dos números y muestre su suma.",
      },
    },
    starterCode: {
      python: "texto = input('Número: ')\nnumero = int(texto)\nprint(numero * 2)",
    },
  }),
  lesson({
    id: "les-m1-1",
    moduleSlug: "m1-fundamentos-python",
    slug: "variables-y-referencias",
    title: "Variables y referencias sin el mito de la caja",
    primaryLanguage: "python",
    orderIndex: 1,
    glossarySlugs: ["variable", "referencia", "tipo-de-dato"],
    semanticWave: wave(
      "En la vida diaria, el nombre «Ana» no es Ana: es una forma de referirse a una persona. En Python, el nombre de una variable tampoco es el valor: es una etiqueta que apunta a un objeto.",
      "La asignación nombre = valor enlaza un nombre con un objeto. Si el objeto es mutable, como una lista, otro nombre puede apuntar al mismo objeto. Los enteros y las cadenas no se modifican en el sitio: se crea un objeto nuevo.",
      "Este modelo evita el error de pensar que b = a copia siempre el contenido. En Java y C# las variables de objeto también guardan referencias, aunque el tipo se declare de forma explícita.",
    ),
    primm: {
      predict: {
        prompt: "¿Qué imprimirá este código? Distingue reasignar un entero de mutar una lista.",
        language: "python",
        starterCode: "a = 3\nb = a\nb = b + 1\nprint(a, b)\nxs = [1]\nys = xs\nys.append(2)\nprint(xs, ys)",
      },
      run: {
        instructions: "Ejecuta y comprueba que el entero no cambió en a, pero la lista sí cambió en xs.",
      },
      investigate: {
        questions: [
          "¿Por qué b = b + 1 no modifica a?",
          "¿Por qué ys.append(2) sí modifica xs?",
        ],
      },
      modify: {
        challenges: ["Reasigna ys a una lista nueva y observa que xs deja de cambiar."],
      },
      make: {
        prompt:
          "Escribe un programa con un entero y una lista que demuestre, con prints, la diferencia entre reasignar y mutar.",
      },
    },
    starterCode: {
      python:
        "a = 3\nb = a\nb = b + 1\nprint(a, b)\nxs = [1]\nys = xs\nys.append(2)\nprint(xs, ys)",
    },
  }),
  lesson({
    id: "les-m1-2",
    moduleSlug: "m1-fundamentos-python",
    slug: "condicionales-y-logica",
    title: "Condicionales y lógica booleana",
    primaryLanguage: "python",
    orderIndex: 2,
    glossarySlugs: ["condicional", "tipo-de-dato"],
    semanticWave: wave(
      "Un condicional es como un semáforo: si está en verde, avanzas; si no, te detienes. El programa elige un camino según una pregunta de sí o no.",
      "En Python, if evalúa una expresión booleana. and, or y not combinan condiciones. La indentación marca el bloque que pertenece a cada rama. elif permite más de dos caminos y else cubre el resto.",
      "La misma idea aparece en Java y C# con llaves en lugar de indentación. El falso amigo está en la sintaxis del bloque, no en la lógica.",
    ),
    primm: {
      predict: {
        prompt: "Si nota vale 78, ¿qué mensaje se imprimirá?",
        language: "python",
        starterCode:
          "nota = 78\nif nota >= 90:\n    print('excelente')\nelif nota >= 70:\n    print('aprobado')\nelse:\n    print('refuerzo')",
      },
      run: { instructions: "Ejecuta el programa y confirma la rama que se tomó." },
      investigate: {
        questions: [
          "¿Qué ocurre si cambias el orden de las condiciones y pones nota >= 70 primero?",
          "¿Por qué la indentación es obligatoria en Python?",
        ],
      },
      modify: {
        challenges: ["Añade una rama para nota >= 60 que imprima 'recuperación'."],
      },
      make: {
        prompt: "Escribe un programa que lea una edad e indique si la cuenta puede ser autónoma (16 o más).",
      },
    },
    starterCode: {
      python:
        "nota = 78\nif nota >= 90:\n    print('excelente')\nelif nota >= 70:\n    print('aprobado')\nelse:\n    print('refuerzo')",
    },
  }),
  lesson({
    id: "les-m1-3",
    moduleSlug: "m1-fundamentos-python",
    slug: "bucles-for-while",
    title: "Bucles for y while con subtareas etiquetadas",
    primaryLanguage: "python",
    orderIndex: 3,
    glossarySlugs: ["bucle", "lista"],
    semanticWave: wave(
      "Un bucle es repetir una tarea mientras quede trabajo: pasar lista de estudiantes o seguir sumando hasta llegar a una meta.",
      "for recorre una colección conocida. while repite mientras una condición siga siendo verdadera. Cada vuelta debe acercarte al final; si no, el bucle no termina.",
      "Etiquetar subtareas —inicializar, comprobar, actualizar— te ayuda a traducir el mismo bucle a Java y C# sin perder el control del estado.",
    ),
    primm: {
      predict: {
        prompt: "¿Cuántas líneas imprimirá el for y cuál será el valor final de total?",
        language: "python",
        starterCode: "total = 0\nfor n in [2, 4, 6]:\n    total = total + n\n    print(n)\nprint(total)",
      },
      run: { instructions: "Ejecuta y sigue el valor de total en cada vuelta." },
      investigate: {
        questions: [
          "¿Qué subtarea inicializa el acumulador?",
          "¿Qué pasaría si olvidas actualizar la condición de un while?",
        ],
      },
      modify: {
        challenges: ["Reescribe el mismo recorrido con while y un índice."],
      },
      make: {
        prompt: "Escribe un programa que sume los números del 1 al 10 con un bucle y muestre el total.",
        exerciseSlug: "suma-1-a-10",
      },
    },
    starterCode: {
      python: "total = 0\nfor n in [2, 4, 6]:\n    total = total + n\n    print(n)\nprint(total)",
    },
    subgoals: ["Inicializar el acumulador", "Recorrer cada valor", "Actualizar el total", "Mostrar el resultado"],
  }),
  lesson({
    id: "les-m1-4",
    moduleSlug: "m1-fundamentos-python",
    slug: "funciones-return-vs-print",
    title: "Funciones: return frente a print",
    primaryLanguage: "python",
    orderIndex: 4,
    glossarySlugs: ["funcion", "parametro-vs-argumento", "retorno-vs-impresion", "alcance"],
    semanticWave: wave(
      "Una función es una máquina con ranura de entrada y bandeja de salida. print enseña un papel; return entrega el resultado para que otra parte del programa lo use.",
      "Los parámetros son nombres locales. Los argumentos son los valores que pasas al llamar. return termina la función y entrega un valor. print solo muestra texto y devuelve None.",
      "En las pruebas automáticas casi siempre necesitamos return. Si una función solo imprime, pytest no puede comparar el resultado con facilidad.",
    ),
    primm: {
      predict: {
        prompt: "¿Qué imprimirá print(doble(4)) y qué valor queda disponible para otras operaciones?",
        language: "python",
        starterCode: "def doble(n):\n    return n * 2\n\nprint(doble(4))\nprint(doble(4) + 1)",
      },
      run: { instructions: "Ejecuta y observa que el valor retornado se puede reutilizar." },
      investigate: {
        questions: [
          "¿Qué devolvería doble si usara print en lugar de return?",
          "¿n existe fuera de la función?",
        ],
      },
      modify: {
        challenges: ["Añade una función triple que retorne el valor, no que lo imprima."],
      },
      make: {
        prompt: "Escribe una función area_rectangulo(base, altura) que retorne el área.",
        exerciseSlug: "area-rectangulo",
      },
    },
    starterCode: {
      python: "def doble(n):\n    return n * 2\n\nprint(doble(4))\nprint(doble(4) + 1)",
    },
  }),
  lesson({
    id: "les-m3-1",
    moduleSlug: "m3-puente-multilenguaje",
    slug: "python-a-java-25",
    title: "De Python 3.14 a Java 25 con JEP 512",
    primaryLanguage: "multi",
    orderIndex: 1,
    glossarySlugs: ["tipado-estatico-dinamico", "funcion"],
    semanticWave: wave(
      "Cambiar de Python a Java es como pasar de un cuaderno libre a un formulario con casillas tipadas. El algoritmo es el mismo; las casillas obligan a declarar el tipo.",
      "Java 25 permite archivos fuente compactos: void main() { IO.println(...); } sin escribir todavía una clase pública completa. Aun así, cada variable tiene tipo y el bloque usa llaves.",
      "Cuando el puente esté claro, podrás leer un programa Python y reescribirlo en Java conservando entradas, decisiones y salidas.",
    ),
    falseFriends: [
      {
        title: "División de enteros",
        python: "print(5 / 2)  # 2.5",
        java: "IO.println(5 / 2); // 2",
        csharp: "Console.WriteLine(5 / 2); // 2",
        note: "En Python 3, / siempre produce división real. En Java y C#, si ambos operandos son enteros, el resultado es entero.",
      },
    ],
    primm: {
      predict: {
        prompt: "¿Qué imprime el programa Java compacto?",
        language: "java",
        starterCode: 'void main() {\n    IO.println("Hola desde Java 25");\n}',
      },
      run: { instructions: "Ejecuta el equivalente en el laboratorio Java y compara con Python." },
      investigate: {
        questions: [
          "¿Qué papel cumple IO.println frente a print de Python?",
          "¿Por qué Java exige punto y coma?",
        ],
      },
      modify: { challenges: ["Haz que el programa imprima el resultado de 7 + 5."] },
      make: {
        prompt: "Escribe un void main() que declare int edad = 16 e imprima si es mayor o igual a 16.",
        exerciseSlug: "java-edad-autonoma",
      },
    },
    starterCode: {
      python: 'print("Hola desde Python 3.14")',
      java: 'void main() {\n    IO.println("Hola desde Java 25");\n}',
      csharp: 'Console.WriteLine("Hola desde C# 14");',
    },
  }),
  lesson({
    id: "les-m3-2",
    moduleSlug: "m3-puente-multilenguaje",
    slug: "python-a-csharp-14",
    title: "De Python 3.14 a C# 14 / .NET 10",
    primaryLanguage: "multi",
    orderIndex: 2,
    glossarySlugs: ["tipado-estatico-dinamico", "alcance"],
    semanticWave: wave(
      "C# 14 permite instrucciones de nivel superior: puedes escribir Console.WriteLine sin declarar todavía una clase. Se parece a un script, pero el compilador sigue exigiendo tipos.",
      "Las variables se declaran con tipo o con var. Los bloques usan llaves. El alcance de una variable termina al cerrar la llave, no solo por la indentación.",
      "Comparar el mismo algoritmo en Python y C# te entrena para leer errores del compilador y no solo de ejecución.",
    ),
    falseFriends: [
      {
        title: "Igualdad de texto",
        python: 'print("hola" == "hola")',
        java: 'IO.println("hola".equals("hola"));',
        csharp: 'Console.WriteLine("hola" == "hola");',
        note: "En Java, == compara referencias en objetos; para texto se usa equals. En C# y Python, == en cadenas compara contenido.",
      },
    ],
    primm: {
      predict: {
        prompt: "¿Qué imprime este programa de nivel superior en C#?",
        language: "csharp",
        starterCode: 'var lenguaje = "C# 14";\nConsole.WriteLine($"Hola desde {lenguaje}");',
      },
      run: { instructions: "Ejecuta el programa C# en el laboratorio remoto." },
      investigate: {
        questions: [
          "¿Qué diferencia hay entre var y declarar string de forma explícita?",
          "¿Dónde termina el alcance de lenguaje?",
        ],
      },
      modify: { challenges: ["Cambia el mensaje para incluir .NET 10."] },
      make: {
        prompt: "Escribe un programa C# que declare int nota = 80 e imprima aprobado si nota >= 70.",
        exerciseSlug: "csharp-nota-aprobada",
      },
    },
    starterCode: {
      python: 'lenguaje = "Python 3.14"\nprint(f"Hola desde {lenguaje}")',
      java: 'void main() {\n    var lenguaje = "Java 25";\n    IO.println("Hola desde " + lenguaje);\n}',
      csharp: 'var lenguaje = "C# 14";\nConsole.WriteLine($"Hola desde {lenguaje}");',
    },
  }),
  lesson({
    id: "les-m3-3",
    moduleSlug: "m3-puente-multilenguaje",
    slug: "laboratorio-falsos-amigos",
    title: "Laboratorio de falsos amigos en tres lenguajes",
    primaryLanguage: "multi",
    orderIndex: 3,
    glossarySlugs: ["referencia", "lista", "diccionario", "alcance"],
    semanticWave: wave(
      "Un falso amigo es una palabra o un símbolo que se parece entre idiomas pero no significa lo mismo. En programación ocurre con /, ==, las llaves y las colecciones.",
      "Asignar una lista en Python copia la referencia. En Java, ArrayList también se comparte por referencia. La división / y la igualdad de texto cambian según el lenguaje. El alcance en Python lo marca la indentación; en Java y C#, las llaves.",
      "Si detectas el falso amigo antes de traducir, evitas errores que el compilador a veces no ve, como un programa que compila pero calcula mal.",
    ),
    falseFriends: [
      {
        title: "Asignación y referencia",
        python: "a = [1]\nb = a\nb.append(2)",
        java: "var a = new ArrayList<Integer>();\nvar b = a;\nb.add(2);",
        csharp: "var a = new List<int>();\nvar b = a;\nb.Add(2);",
        note: "En los tres lenguajes, b = a no clona la colección: ambos nombres ven la misma mutación.",
      },
      {
        title: "División /",
        python: "print(7 / 2)",
        java: "IO.println(7 / 2);",
        csharp: "Console.WriteLine(7 / 2);",
        note: "Python 3 produce 3.5. Java y C# producen 3 si ambos operandos son enteros.",
      },
      {
        title: "Igualdad de texto",
        python: 'print("sol" == "sol")',
        java: 'IO.println("sol".equals("sol"));',
        csharp: 'Console.WriteLine("sol" == "sol");',
        note: "No traduzcas == de Python a == de Java cuando compares cadenas.",
      },
      {
        title: "Alcance de bloque",
        python: "if True:\n    x = 1\nprint(x)",
        java: "void main() {\n    if (true) {\n        int x = 1;\n    }\n}",
        csharp: "if (true) {\n    int x = 1;\n}",
        note: "En Python, x sigue visible después del if. En Java y C#, x muere al cerrar la llave.",
      },
    ],
    primm: {
      predict: {
        prompt: "Antes de ejecutar, predice el resultado de 7 / 2 en Python y en Java.",
        language: "python",
        starterCode: "print(7 / 2)",
      },
      run: { instructions: "Ejecuta Python en el navegador y Java en el laboratorio remoto." },
      investigate: {
        questions: [
          "¿Qué falso amigo te haría creer que Java imprime 3.5?",
          "¿Por qué equals es necesario en Java?",
        ],
      },
      modify: {
        challenges: ["Reescribe la división Java para obtener 3.5 usando 7 / 2.0."],
      },
      make: {
        prompt:
          "Entrega una tabla propia con tres falsos amigos y un ejemplo mínimo en cada lenguaje.",
      },
    },
    starterCode: {
      python: "print(7 / 2)",
      java: "void main() {\n    IO.println(7 / 2);\n    IO.println(7 / 2.0);\n}",
      csharp: "Console.WriteLine(7 / 2);\nConsole.WriteLine(7 / 2.0);",
    },
  }),
  lesson({
    id: "les-m2-1",
    moduleSlug: "m2-estructuras-python",
    slug: "listas-y-diccionarios",
    title: "Listas y diccionarios para modelar datos",
    primaryLanguage: "python",
    orderIndex: 1,
    glossarySlugs: ["lista", "diccionario"],
    semanticWave: wave(
      "Una lista es una fila numerada de casilleros. Un diccionario es un archivador con etiquetas: buscas por nombre, no por posición.",
      "list conserva el orden y admite duplicados. dict asocia claves únicas a valores. Recorrer un diccionario exige decidir si necesitas claves, valores o pares.",
      "En Java usarás ArrayList y HashMap; en C#, List y Dictionary. El modelo mental de secuencia frente a mapa se mantiene.",
    ),
    primm: {
      predict: {
        prompt: "¿Qué imprimirá este programa?",
        language: "python",
        starterCode:
          "estudiante = {'nombre': 'Luis', 'nota': 88}\nprint(estudiante['nombre'])\nprint(len(estudiante))",
      },
      run: { instructions: "Ejecuta y comprueba el acceso por clave." },
      investigate: {
        questions: ["¿Qué error aparece si pides estudiante['edad']?", "¿Una lista permitiría la misma búsqueda por nombre?"],
      },
      modify: { challenges: ["Añade la clave 'grupo' y imprímela."] },
      make: { prompt: "Crea una lista de tres diccionarios de estudiantes e imprime cada nombre." },
    },
    starterCode: {
      python: "estudiante = {'nombre': 'Luis', 'nota': 88}\nprint(estudiante['nombre'])\nprint(len(estudiante))",
    },
  }),
  lesson({
    id: "les-m4-1",
    moduleSlug: "m4-objetos",
    slug: "clases-y-objetos",
    title: "Clases, objetos y encapsulación",
    primaryLanguage: "python",
    orderIndex: 1,
    glossarySlugs: ["clase", "objeto", "encapsulacion"],
    semanticWave: wave(
      "Una clase es el molde de una galleta; el objeto es la galleta concreta. Puedes hornear muchas galletas con el mismo molde.",
      "La clase define atributos y métodos. El objeto guarda su propio estado. Encapsular significa ofrecer operaciones claras y no dejar que cualquier parte del programa altere el estado interno sin control.",
      "Java y C# hacen esta idea más visible con modificadores de acceso. El diseño, sin embargo, empieza igual: qué sabe el objeto y qué puede hacer.",
    ),
    primm: {
      predict: {
        prompt: "¿Qué imprimirá cuenta.saldo después de depositar?",
        language: "python",
        starterCode:
          "class Cuenta:\n    def __init__(self, saldo):\n        self.saldo = saldo\n    def depositar(self, monto):\n        self.saldo += monto\n\ncuenta = Cuenta(10)\ncuenta.depositar(5)\nprint(cuenta.saldo)",
      },
      run: { instructions: "Ejecuta y relaciona el objeto con su estado." },
      investigate: {
        questions: ["¿Cuántos objetos Cuenta existen?", "¿self apunta a la clase o al objeto?"],
      },
      modify: { challenges: ["Añade un método retirar que no permita saldo negativo."] },
      make: { prompt: "Crea una clase Estudiante con nombre y un método presentarse que retorne un texto." },
    },
    starterCode: {
      python:
        "class Cuenta:\n    def __init__(self, saldo):\n        self.saldo = saldo\n    def depositar(self, monto):\n        self.saldo += monto\n\ncuenta = Cuenta(10)\ncuenta.depositar(5)\nprint(cuenta.saldo)",
    },
  }),
  lesson({
    id: "les-m5-1",
    moduleSlug: "m5-pruebas",
    slug: "primera-prueba-unitaria",
    title: "Primera prueba unitaria",
    primaryLanguage: "python",
    orderIndex: 1,
    glossarySlugs: ["prueba-unitaria", "funcion"],
    semanticWave: wave(
      "Probar un programa es como revisar un vuelto: no basta con que la caja se abra; el número tiene que ser el correcto.",
      "Una prueba unitaria llama a una función con una entrada conocida y compara el retorno con el valor esperado. Un código de salida 0 no demuestra que las pruebas existan: hace falta un reporte con el conteo exacto de casos.",
      "pytest, JUnit 5 y xUnit cumplen el mismo papel en Python, Java y C#. El calificador de CodePro Academy exige ese reporte estructurado.",
    ),
    primm: {
      predict: {
        prompt: "Si doble retorna n * 2, ¿pasará la prueba assert doble(3) == 6?",
        language: "python",
        starterCode: "def doble(n):\n    return n * 2\n\nprint(doble(3) == 6)",
      },
      run: { instructions: "Ejecuta y relaciona el booleano con una aserción de prueba." },
      investigate: {
        questions: [
          "¿Por qué una función que solo imprime dificulta la prueba?",
          "¿Qué significa que falte el reporte de pruebas?",
        ],
      },
      modify: { challenges: ["Añade un caso con cero y otro con un número negativo."] },
      make: {
        prompt: "Escribe doble y una prueba que falle a propósito si alguien cambia el retorno por n + 2.",
      },
    },
    starterCode: {
      python: "def doble(n):\n    return n * 2\n\nprint(doble(3) == 6)",
    },
  }),
  lesson({
    id: "les-m6-1",
    moduleSlug: "m6-diseno-java",
    slug: "interfaces-en-java-25",
    title: "Interfaces y contratos en Java 25",
    primaryLanguage: "java",
    orderIndex: 1,
    glossarySlugs: ["interfaz", "clase"],
    semanticWave: wave(
      "Una interfaz es como el enchufe de la pared: promete una forma de conexión. El aparato concreto puede ser distinto mientras respete el contrato.",
      "En Java, una interfaz declara métodos que una clase se compromete a implementar. El resto del programa puede depender del contrato y no de un tipo concreto.",
      "Este diseño permite cambiar la implementación sin reescribir a quien la usa, una habilidad de diseño de software de nivel intermedio.",
    ),
    primm: {
      predict: {
        prompt: "Si Saludador declara saludar(), ¿qué debe hacer una clase que lo implemente?",
        language: "java",
        starterCode:
          "interface Saludador {\n    String saludar();\n}\n\nclass SaludadorEs implements Saludador {\n    public String saludar() {\n        return \"Hola\";\n    }\n}\n\nvoid main() {\n    Saludador s = new SaludadorEs();\n    IO.println(s.saludar());\n}",
      },
      run: { instructions: "Ejecuta el programa Java y observa la llamada a través de la interfaz." },
      investigate: {
        questions: ["¿Por qué la variable s tiene tipo Saludador y no SaludadorEs?", "¿Qué ocurre si falta saludar()?"],
      },
      modify: { challenges: ["Añade otra clase SaludadorEn que retorne Hello."] },
      make: { prompt: "Define una interfaz Calculadora con sumar y una clase que la implemente." },
    },
    starterCode: {
      java: "interface Saludador {\n    String saludar();\n}\n\nclass SaludadorEs implements Saludador {\n    public String saludar() {\n        return \"Hola\";\n    }\n}\n\nvoid main() {\n    Saludador s = new SaludadorEs();\n    IO.println(s.saludar());\n}",
    },
  }),
  lesson({
    id: "les-m7-1",
    moduleSlug: "m7-proyecto-csharp",
    slug: "mini-proyecto-csharp",
    title: "Mini proyecto: promedio de notas en C# 14",
    primaryLanguage: "csharp",
    orderIndex: 1,
    glossarySlugs: ["lista", "funcion", "prueba-unitaria"],
    semanticWave: wave(
      "Un proyecto pequeño junta piezas que ya conoces: una colección de notas, una función que calcula y una salida clara.",
      "En C# 14 puedes usar List<double>, un método local o de nivel superior y pruebas xUnit para fijar el comportamiento del promedio.",
      "El objetivo no es un sistema enorme, sino un programa completo: datos, cálculo, resultado y evidencia de que el cálculo es correcto.",
    ),
    primm: {
      predict: {
        prompt: "¿Cuál será el promedio de 10, 8 y 9?",
        language: "csharp",
        starterCode:
          "var notas = new List<double> { 10, 8, 9 };\nvar promedio = notas.Average();\nConsole.WriteLine(promedio);",
      },
      run: { instructions: "Ejecuta el programa C# y comprueba el promedio." },
      investigate: {
        questions: ["¿Qué ocurre si la lista está vacía?", "¿Average retorna o solo imprime?"],
      },
      modify: { challenges: ["Muestra también la nota máxima."] },
      make: {
        prompt: "Escribe una función Promedio que reciba una lista y retorne el valor, lista para una prueba xUnit.",
      },
    },
    starterCode: {
      csharp:
        "var notas = new List<double> { 10, 8, 9 };\nvar promedio = notas.Average();\nConsole.WriteLine(promedio);",
    },
  }),
];

const glossaryTerms = [
  ["variable", "Variable", "fundamentos", "M1", "Un nombre que usamos para referirnos a un valor durante el programa.", "Es como la etiqueta de un frasco: la etiqueta no es el contenido.", "La etiqueta no guarda el valor dentro de una caja; si cambias el objeto, todos los nombres que lo apuntan lo ven.", "Una variable es un identificador ligado a un objeto o valor en un ámbito determinado.", "nombre = 'Ana'", "String nombre = \"Ana\";", "string nombre = \"Ana\";", "Creer que b = a siempre copia el contenido de una lista."],
  ["referencia", "Referencia", "fundamentos", "M0", "Una forma de apuntar a un objeto que vive en memoria.", "Es como un número de guardarropa: no llevas el abrigo en el papel, pero el papel te permite recuperarlo.", "Dos tickets pueden apuntar al mismo abrigo; cambiar el abrigo afecta a quien use cualquiera de los tickets.", "Una referencia es un valor que identifica la ubicación de un objeto en el montón.", "a = [1]\nb = a", "var a = new ArrayList<Integer>();\nvar b = a;", "var a = new List<int>();\nvar b = a;", "Pensar que asignar una lista crea automáticamente una copia independiente."],
  ["pila-stack", "Pila (stack)", "memoria", "M0", "La zona donde se apilan las llamadas a funciones y sus nombres locales.", "Es una pila de platos: el último plato que pones es el primero que quitas.", "La pila no guarda para siempre los objetos grandes; solo el contexto de la llamada actual.", "La pila de ejecución almacena marcos de activación con parámetros, locales y la dirección de retorno.", "def f():\n    x = 1\n    return x", "int f() {\n    int x = 1;\n    return x;\n}", "int F() {\n    int x = 1;\n    return x;\n}", "Confundir la pila de llamadas con una lista de Python llamada stack."],
  ["monton-heap", "Montón (heap)", "memoria", "M0", "La zona donde viven los objetos creados durante la ejecución.", "Es un almacén con estantes: los objetos se quedan ahí mientras alguien tenga la referencia.", "El montón no decide el orden de las llamadas; eso lo hace la pila.", "El montón es la región de memoria dinámica donde se alojan objetos y estructuras cuyo tiempo de vida no depende solo del marco actual.", "datos = {'a': 1}", "var datos = new HashMap<String, Integer>();", "var datos = new Dictionary<string, int>();", "Creer que al salir de una función se borra todo objeto que esa función creó."],
  ["algoritmo", "Algoritmo", "fundamentos", "M0", "Una lista finita de pasos precisos para resolver un problema.", "Es una receta: ingredientes, orden y un resultado comprobable.", "Una receta vaga como «cocina un rato» no es un algoritmo porque no se puede seguir sin adivinar.", "Un algoritmo es un procedimiento efectivo, finito y no ambiguo que transforma una entrada en una salida.", "pasos = ['leer', 'calcular', 'mostrar']", "IO.println(\"leer\");", "Console.WriteLine(\"leer\");", "Escribir pasos en un orden que no se puede ejecutar."],
  ["tipo-de-dato", "Tipo de dato", "fundamentos", "M1", "La clase de valor con la que trabajamos: número, texto, verdadero o falso, colección.", "Es como distinguir litros de kilos: no se mezclan sin una conversión consciente.", "El tipo no es el nombre de la variable; es la naturaleza del valor.", "Un tipo define el conjunto de valores posibles y las operaciones válidas sobre ellos.", "edad = 16\nnombre = 'Ada'", "int edad = 16;\nString nombre = \"Ada\";", "int edad = 16;\nstring nombre = \"Ada\";", "Sumar un texto y un número sin convertir el texto."],
  ["tipado-estatico-dinamico", "Tipado estático vs dinámico", "fundamentos", "M3", "En tipado dinámico el tipo se conoce al ejecutar; en estático se declara y se revisa al compilar.", "El dinámico es una conversación libre; el estático es un formulario con casillas obligatorias.", "Dinámico no significa sin tipos: Python sí tiene tipos, solo que no se escriben siempre.", "El tipado estático verifica compatibilidad de tipos antes de ejecutar; el dinámico la verifica en tiempo de ejecución.", "x = 3\nx = 'hola'", "int x = 3;", "int x = 3;", "Creer que Java aceptará x = \"hola\" después de declarar int x."],
  ["condicional", "Condicional", "control", "M1", "Una instrucción que elige un camino según una condición.", "Es un semáforo o una pregunta de sí o no que cambia lo que haces después.", "Una condición mal ordenada puede impedir que se evalúen los casos más específicos.", "Un condicional evalúa una expresión booleana y ejecuta el bloque asociado a la rama verdadera.", "if nota >= 70:\n    print('ok')", "if (nota >= 70) {\n    IO.println(\"ok\");\n}", "if (nota >= 70) {\n    Console.WriteLine(\"ok\");\n}", "Olvidar la indentación o las llaves del bloque."],
  ["bucle", "Bucle for/while", "control", "M1", "Una estructura que repite instrucciones.", "for es pasar lista; while es seguir intentando mientras se cumpla una condición.", "Un while sin actualización puede no terminar nunca.", "Un bucle repite un bloque; for itera sobre una secuencia o un rango y while depende de una condición.", "for n in range(3):\n    print(n)", "for (int n = 0; n < 3; n++) {\n    IO.println(n);\n}", "for (int n = 0; n < 3; n++) {\n    Console.WriteLine(n);\n}", "Modificar la lista mientras se recorre sin entender el efecto."],
  ["funcion", "Función", "fundamentos", "M1", "Un bloque con nombre que realiza una tarea y puede recibir datos.", "Es una máquina: entra materia prima y sale un producto.", "Una función que solo imprime no entrega el producto a quien la llamó.", "Una función encapsula un cálculo, recibe parámetros y puede retornar un valor.", "def doble(n):\n    return n * 2", "int doble(int n) {\n    return n * 2;\n}", "int Doble(int n) {\n    return n * 2;\n}", "Usar print cuando el resto del programa necesita el valor."],
  ["parametro-vs-argumento", "Parámetro vs argumento", "fundamentos", "M1", "El parámetro es el nombre en la definición; el argumento es el valor de la llamada.", "El parámetro es el hueco del molde; el argumento es la masa que pones en ese hueco.", "No son sinónimos: uno vive en la definición y el otro en la llamada.", "Los parámetros forman parte de la firma; los argumentos son las expresiones evaluadas al invocar.", "def saludar(nombre):\n    return nombre\nsaludar('Ada')", "String saludar(String nombre) {\n    return nombre;\n}", "string Saludar(string nombre) {\n    return nombre;\n}", "Llamar a la función con menos argumentos de los que pide."],
  ["retorno-vs-impresion", "Retorno vs impresión", "fundamentos", "M1", "Retornar entrega un valor; imprimir solo lo muestra en pantalla.", "Imprimir es enseñar el resultado; retornar es entregarlo en la mano.", "Un valor impreso desaparece de la lógica del programa si no se retorna.", "return finaliza la función y produce un valor; print o Console.WriteLine escriben en la salida estándar.", "def f():\n    return 3", "int f() {\n    return 3;\n}", "int F() {\n    return 3;\n}", "Escribir print y luego intentar sumar el resultado de la función."],
  ["alcance", "Alcance (scope)", "fundamentos", "M1", "La región del programa donde un nombre es visible.", "Es como una habitación: lo que está dentro no siempre se ve desde el pasillo.", "En Python el alcance no lo marcan las llaves; en Java y C# sí.", "El alcance determina dónde un identificador puede resolverse según las reglas léxicas del lenguaje.", "def f():\n    x = 1\n    return x", "void f() {\n    int x = 1;\n}", "void F() {\n    int x = 1;\n}", "Usar una variable local fuera de su función o bloque."],
  ["lista", "Lista / ArrayList / List", "colecciones", "M2", "Una colección ordenada de elementos a la que se accede por posición.", "Es una fila de casilleros numerados desde cero.", "La posición no es un nombre: el índice 1 es el segundo elemento.", "Una lista mantiene orden e indexación; ArrayList y List<T> son las formas tipadas habituales en Java y C#.", "xs = [10, 20]\nprint(xs[0])", "var xs = new ArrayList<Integer>();\nxs.add(10);", "var xs = new List<int> { 10, 20 };", "Pedir el índice 1 cuando se quería el primer elemento."],
  ["diccionario", "Diccionario / HashMap / Dictionary", "colecciones", "M2", "Una colección que asocia claves únicas con valores.", "Es un archivador: buscas por etiqueta, no por el número de cajón.", "Si la clave no existe, el acceso directo falla; hay que comprobar o usar un valor por defecto.", "Un mapa asocia claves a valores; dict, HashMap y Dictionary son las formas usuales.", "d = {'a': 1}\nprint(d['a'])", "var d = new HashMap<String, Integer>();\nd.put(\"a\", 1);", "var d = new Dictionary<string, int> { [\"a\"] = 1 };", "Usar una clave inexistente sin comprobarla."],
  ["clase", "Clase", "objetos", "M4", "El molde que describe qué datos y operaciones tendrán sus objetos.", "Es el plano de una casa, no la casa construida.", "La clase no guarda el estado de cada ejemplar; eso lo hace el objeto.", "Una clase define atributos y métodos que caracterizan a sus instancias.", "class Perro:\n    pass", "class Perro {}", "class Perro {}", "Llamar a un método de instancia sin crear el objeto."],
  ["objeto", "Objeto", "objetos", "M4", "Un ejemplar concreto creado a partir de una clase.", "Es la casa construida a partir del plano.", "Dos objetos de la misma clase pueden tener estados distintos.", "Un objeto es una instancia con identidad, estado y comportamiento.", "p = Perro()", "var p = new Perro();", "var p = new Perro();", "Confundir el nombre de la clase con el objeto ya creado."],
  ["encapsulacion", "Encapsulación", "objetos", "M4", "Ocultar el detalle interno y ofrecer operaciones claras para usar un objeto.", "Es el capó del carro: conduces con el volante, no tocando cada cable.", "Encapsular no es esconder por capricho; es proteger invariantes como un saldo no negativo.", "La encapsulación agrupa estado y operaciones y restringe el acceso directo a la representación interna.", "class Cuenta:\n    def __init__(self):\n        self._saldo = 0", "class Cuenta {\n    private int saldo;\n}", "class Cuenta {\n    private int saldo;\n}", "Dejar que cualquier código modifique el saldo sin reglas."],
  ["interfaz", "Interfaz", "diseño", "M6", "Un contrato de métodos que una clase se compromete a cumplir.", "Es el enchufe: importa la forma prometida, no la marca del aparato.", "Una interfaz no es un objeto listo para usarse; hay que implementarla.", "Una interfaz declara un contrato de comportamiento independiente de la implementación concreta.", "from typing import Protocol", "interface Saludador {\n    String saludar();\n}", "interface ISaludador {\n    string Saludar();\n}", "Intentar instanciar una interfaz como si fuera una clase concreta."],
  ["prueba-unitaria", "Prueba unitaria", "calidad", "M5", "Una comprobación automática de una pieza pequeña del programa.", "Es revisar un tornillo concreto, no solo encender la máquina.", "Que el programa no se caiga no significa que el resultado sea el correcto.", "Una prueba unitaria ejecuta una unidad con entradas conocidas y compara el resultado con el esperado mediante un reporte.", "assert doble(3) == 6", "assertEquals(6, doble(3));", "Assert.Equal(6, Doble(3));", "Aceptar un código de salida 0 sin un reporte de casos."],
  ["entero", "Entero", "fundamentos", "M1", "Un número sin parte decimal, como 3 o -12.", "Es contar sillas: no hay media silla en el conteo habitual.", "Dividir enteros no siempre produce otro entero en todos los lenguajes.", "El tipo entero representa valores discretos y operaciones aritméticas exactas dentro de su rango.", "n = 3", "int n = 3;", "int n = 3;", "Esperar 2.5 al dividir 5 entre 2 en Java o C#."],
  ["cadena", "Cadena de texto", "fundamentos", "M1", "Una secuencia de caracteres, como un nombre o un mensaje.", "Es un collar de letras en un orden fijo.", "En algunos lenguajes comparar cadenas con == no mira el contenido.", "Una cadena es un valor de texto inmutable en Python, Java y C#.", "msg = 'hola'", "String msg = \"hola\";", "string msg = \"hola\";", "Usar == para texto en Java en lugar de equals."],
  ["booleano", "Booleano", "fundamentos", "M1", "Un valor que solo puede ser verdadero o falso.", "Es un interruptor de dos posiciones.", "En Python, otros valores pueden comportarse como verdaderos o falsos en un if.", "El tipo booleano representa los valores de verdad usados por condiciones y operadores lógicos.", "activo = True", "boolean activo = true;", "bool activo = true;", "Escribir True con minúscula en Python."],
  ["indice", "Índice", "colecciones", "M2", "La posición numérica de un elemento, casi siempre empezando en cero.", "Es el número de asiento: el primero es el 0 en programación.", "El último índice válido es longitud menos uno.", "Un índice identifica la posición de un elemento en una secuencia.", "print(['a', 'b'][0])", "IO.println(List.of(\"a\", \"b\").get(0));", "Console.WriteLine(new[] { \"a\", \"b\" }[0]);", "Pedir el índice igual a la longitud de la lista."],
  ["excepcion", "Excepción", "calidad", "M5", "Un aviso de que ocurrió un error durante la ejecución.", "Es una alarma: el programa se detiene o desvía el flujo porque algo no cuadra.", "Capturar una excepción sin entenderla puede ocultar el verdadero problema.", "Una excepción es un objeto que señala una condición anómala y puede propagarse por la pila.", "int('hola')", "Integer.parseInt(\"hola\");", "int.Parse(\"hola\");", "Ignorar el mensaje de error y cambiar líneas al azar."],
  ["compilacion", "Compilación", "herramientas", "M3", "Traducir el código fuente a una forma que la máquina o el entorno puede ejecutar.", "Es traducir un discurso antes de pronunciarlo ante el público.", "Python suele interpretar; Java y C# compilan antes de ejecutar, y un error de tipos aparece en esa fase.", "La compilación analiza el fuente, verifica reglas del lenguaje y genera un artefacto ejecutable o intermedio.", "python3 code.py", "javac Main.java", "dotnet build", "Buscar el error solo en la salida cuando el compilador ni siquiera generó el programa."],
  ["depuracion", "Depuración", "calidad", "M5", "El proceso de encontrar y corregir un defecto observando el estado del programa.", "Es seguir las migas de pan para ver en qué paso se torció el camino.", "Imprimir todo no sustituye una hipótesis clara sobre el fallo.", "Depurar consiste en reproducir el fallo, inspeccionar el estado y corregir la causa, no solo el síntoma.", "print(valor)", "IO.println(valor);", "Console.WriteLine(valor);", "Cambiar varias cosas a la vez y no saber cuál arregló el fallo."],
  ["mutabilidad", "Mutabilidad", "memoria", "M0", "La capacidad de un objeto de cambiar su contenido sin cambiar de identidad.", "Una pizarra se puede borrar y reescribir; una hoja impresa, no.", "Reasignar un nombre no es lo mismo que mutar el objeto al que apuntaba.", "Un objeto mutable permite actualizar su estado interno; uno inmutable exige crear un valor nuevo.", "xs = [1]\nxs.append(2)", "var xs = new ArrayList<Integer>();\nxs.add(1);", "var xs = new List<int> { 1 };\nxs.Add(2);", "Creer que una tupla de Python se puede modificar como una lista."],
  ["modulo", "Módulo", "herramientas", "M1", "Un archivo o unidad que agrupa código reutilizable.", "Es un cajón etiquetado de herramientas: importas solo lo que necesitas.", "El nombre del módulo debe existir en el entorno; si no, aparece ModuleNotFoundError.", "Un módulo organiza definiciones y permite importarlas desde otro archivo.", "import math\nprint(math.sqrt(9))", "import java.util.List;", "using System.Collections.Generic;", "Importar un nombre que no está instalado o mal escrito."],
  ["api", "API", "herramientas", "M7", "Un contrato para que un programa use funciones de otro sin conocer todos sus detalles internos.", "Es el menú de un restaurante: pides un plato sin entrar a la cocina.", "Una API no es la interfaz gráfica; es el conjunto de operaciones disponibles.", "Una API define operaciones, entradas, salidas y errores que un cliente puede invocar.", "respuesta = {'ok': True}", "record Respuesta(boolean ok) {}", "record Respuesta(bool Ok);", "Confundir la página web con el contrato de datos que usa el programa."],
];

const glossary = {
  terms: glossaryTerms.map((row, index) => ({
    id: `term-${index + 1}`,
    slug: row[0],
    term: row[1],
    category: row[2],
    moduleCode: row[3],
    simpleDefinition: row[4],
    everydayAnalogy: row[5],
    analogyLimit: row[6],
    formalDefinition: row[7],
    codeExamples: { python: row[8], java: row[9], csharp: row[10] },
    commonError: row[11],
  })),
};

const exercises = {
  items: [
    {
      id: "ex-suma",
      lessonSlug: "bucles-for-while",
      slug: "suma-1-a-10",
      title: "Suma del 1 al 10",
      instructionsMd:
        "Escribe una función suma_hasta_diez() que retorne la suma de los enteros del 1 al 10. No imprimas el resultado como única salida de la función.",
      language: "python",
      starterFiles: {
        "solution.py": "def suma_hasta_diez():\n    total = 0\n    # completa el bucle\n    return total\n",
      },
      maxScore: 100,
      passThreshold: 70,
      testFramework: "pytest",
      tests: [
        {
          name: "retorna_55",
          isHidden: false,
          testCode: "from solution import suma_hasta_diez\n\ndef test_retorna_55():\n    assert suma_hasta_diez() == 55\n",
          weight: 1,
        },
        {
          name: "retorna_entero",
          isHidden: true,
          testCode: "from solution import suma_hasta_diez\n\ndef test_retorna_entero():\n    assert isinstance(suma_hasta_diez(), int)\n",
          weight: 1,
        },
      ],
    },
    {
      id: "ex-area",
      lessonSlug: "funciones-return-vs-print",
      slug: "area-rectangulo",
      title: "Área de un rectángulo",
      instructionsMd:
        "Define area_rectangulo(base, altura) que retorne el producto. Las pruebas llaman a la función; no basta con imprimir.",
      language: "python",
      starterFiles: {
        "solution.py": "def area_rectangulo(base, altura):\n    return 0\n",
      },
      maxScore: 100,
      passThreshold: 70,
      testFramework: "pytest",
      tests: [
        {
          name: "area_3_4",
          isHidden: false,
          testCode: "from solution import area_rectangulo\n\ndef test_area_3_4():\n    assert area_rectangulo(3, 4) == 12\n",
          weight: 1,
        },
        {
          name: "area_cero",
          isHidden: true,
          testCode: "from solution import area_rectangulo\n\ndef test_area_cero():\n    assert area_rectangulo(0, 9) == 0\n",
          weight: 1,
        },
      ],
    },
    {
      id: "ex-java-edad",
      lessonSlug: "python-a-java-25",
      slug: "java-edad-autonoma",
      title: "Edad autónoma en Java 25",
      instructionsMd:
        "Completa Main.java para imprimir autonoma si la edad es 16 o más. Las pruebas JUnit 5 verifican el método esAutonoma.",
      language: "java",
      starterFiles: {
        "Main.java":
          "public class Main {\n    public static boolean esAutonoma(int edad) {\n        return false;\n    }\n\n    void main() {\n        IO.println(esAutonoma(16));\n    }\n}\n",
      },
      maxScore: 100,
      passThreshold: 70,
      testFramework: "junit5",
      tests: [
        {
          name: "edad16",
          isHidden: false,
          testCode:
            "import static org.junit.jupiter.api.Assertions.assertTrue;\nimport org.junit.jupiter.api.Test;\n\nclass EdadTest {\n    @Test\n    void edad16() {\n        assertTrue(Main.esAutonoma(16));\n    }\n}\n",
          weight: 1,
        },
        {
          name: "edad15",
          isHidden: true,
          testCode:
            "import static org.junit.jupiter.api.Assertions.assertFalse;\nimport org.junit.jupiter.api.Test;\n\nclass EdadOcultaTest {\n    @Test\n    void edad15() {\n        assertFalse(Main.esAutonoma(15));\n    }\n}\n",
          weight: 1,
        },
      ],
    },
    {
      id: "ex-csharp-nota",
      lessonSlug: "python-a-csharp-14",
      slug: "csharp-nota-aprobada",
      title: "Nota aprobada en C# 14",
      instructionsMd:
        "Implementa Solucion.Aprobado(nota) que retorne true cuando la nota sea mayor o igual a 70.",
      language: "csharp",
      starterFiles: {
        "Solucion.cs":
          "public static class Solucion {\n    public static bool Aprobado(int nota) {\n        return false;\n    }\n}\n",
      },
      maxScore: 100,
      passThreshold: 70,
      testFramework: "xunit",
      tests: [
        {
          name: "nota80",
          isHidden: false,
          testCode:
            "using Xunit;\n\npublic class NotaTests {\n    [Fact]\n    public void Nota80() {\n        Assert.True(Solucion.Aprobado(80));\n    }\n}\n",
          weight: 1,
        },
        {
          name: "nota60",
          isHidden: true,
          testCode:
            "using Xunit;\n\npublic class NotaOcultaTests {\n    [Fact]\n    public void Nota60() {\n        Assert.False(Solucion.Aprobado(60));\n    }\n}\n",
          weight: 1,
        },
      ],
    },
  ],
};

const catalog = { tracks, modules, lessons };

writeFileSync(join(root, "src/content/catalog.json"), JSON.stringify(catalog, null, 2));
writeFileSync(join(root, "src/content/glossary.json"), JSON.stringify(glossary, null, 2));
writeFileSync(join(root, "src/content/exercises.json"), JSON.stringify(exercises, null, 2));

for (const item of lessons) {
  writeFileSync(join(curriculumDir, `${item.slug}.json`), JSON.stringify(item, null, 2));
}

console.log(`Contenido escrito: ${lessons.length} lecciones, ${glossary.terms.length} términos, ${exercises.items.length} ejercicios.`);
