import type { Lesson } from "@/content/schemas";

export const LESSONS_M2_M3: Lesson[] = [
  // ===================== M2 (2 LECCIONES EN PYTHON 3.14) =====================
  {
    slug: "listas-y-diccionarios-en-memoria",
    moduleSlug: "m2-datos-errores-pruebas-python",
    sectionSlug: "s2-colecciones-y-calidad",
    order: 8,
    title: "Listas y Diccionarios en memoria",
    subtitle: "Elige entre acceso por posición O(1) en listas y búsqueda por clave O(1) en tablas hash.",
    language: "python",
    durationMin: 20,
    objectives: [
      "Modelar colecciones secuenciales con `list` y mapas clave-valor con `dict`.",
      "Prevenir `IndexError` y `KeyError` usando `.get()` y comprobaciones limpias.",
      "Comprender por qué buscar por clave en un diccionario es mucho más rápido que recorrer una lista.",
    ],
    glossarySlugs: ["lista-coleccion", "diccionario-mapa", "complejidad-temporal", "referencia"],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: fila ordenada frente a guardarropa numerado",
        body: "Si guardas 10,000 usuarios en una lista y buscas el correo de 'sofia@ejemplo.com', tendrás que revisar uno por uno hasta encontrarlo. Si los guardas en un diccionario usando el correo como clave, saltas directo al registro en un solo paso.",
        realWorldExample:
          "En un inventario de tienda: usas una lista para el orden de escaneo en caja y un diccionario `{sku: cantidad}` para consultar existencias instantáneamente.",
      },
      formalize: {
        heading: "2. Formalizar: mutabilidad, índices base-0 y acceso seguro",
        body: "Las listas mantienen orden posicional empezando en el índice `0` (último elemento `lista[-1]`). Los diccionarios asocian claves únicas e inmutables con cualquier valor y permiten lecturas seguras mediante `diccionario.get(clave, valor_por_defecto)`.",
        keyRules: [
          "Usa `.get(clave, 0)` al contar frecuencias para evitar `KeyError` en claves nuevas.",
          "Nunca elimines elementos de una lista mientras la recorres directamente con `for`; crea una nueva lista filtrada.",
          "Recorre pares clave-valor con `for clave, valor in mapa.items():`.",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: la base de JSON, APIs y bases de datos",
        body: "Casi toda respuesta HTTP moderna en JSON se traduce directamente a listas y diccionarios en Python (`List<T>`/`Dictionary<K,V>` en C#, `List<T>`/`Map<K,V>` en Java).",
        engineeringTakeaway:
          "Elegir la estructura de datos correcta simplifica el algoritmo a la mitad antes de escribir un solo bucle.",
      },
    },
    primm: {
      predictPrompt:
        "Dado `inventario = {'teclado': 4}` y la línea `stock = inventario.get('mouse', 0)`, ¿qué ocurre?",
      predictOptions: [
        "Devuelve 0 sin lanzar KeyError y sin modificar el diccionario",
        "Lanza KeyError porque 'mouse' no existe",
        "Inserta 'mouse': 0 dentro del diccionario automáticamente",
        "Devuelve None",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "`.get(clave, default)` consulta sin mutar el diccionario y retorna el valor por defecto cuando la clave no existe.",
      runGoal: "Ejecuta el contador de frecuencias y analiza cómo construye el diccionario desde una lista.",
      investigateQuestions: [
        "¿Qué ocurriría si cambiáramos `conteo.get(palabra, 0) + 1` por `conteo[palabra] + 1`?",
        "¿Por qué normalizamos a minúsculas antes de usar la palabra como clave?",
      ],
      modifyTask: "Ignora cadenas vacías o solo espacios al contar palabras.",
      makeTask: "Asegúrate de que `contar_frecuencias(items)` devuelva un diccionario `{item_en_minusculas: cantidad}`.",
    },
    exercise: {
      slug: "m2-listas-diccionarios",
      title: "Contador de frecuencias con diccionarios",
      language: "python",
      supportedLanguages: ["python", "java", "csharp"],
      instructions:
        "Implementa `contar_frecuencias(items)` que reciba una lista de textos, normalice con `.strip().lower()`, ignore textos vacíos y retorne un diccionario con la cantidad de apariciones de cada palabra.",
      defaultStdin: "",
      starterCode: {
        python: `def contar_frecuencias(items: list[str]) -> dict[str, int]:
    conteo: dict[str, int] = {}
    for raw in items:
        clave = raw.strip().lower()
        if not clave:
            continue
        conteo[clave] = conteo.get(clave, 0) + 1
    return conteo


lenguajes = ["Python", "java", " python ", "C#", "Java", ""]
print(contar_frecuencias(lenguajes))
`,
        java: `import java.util.*;

Map<String, Integer> contarFrecuencias(List<String> items) {
    var conteo = new HashMap<String, Integer>();
    for (var raw : items) {
        var clave = raw.trim().toLowerCase();
        if (clave.isEmpty()) continue;
        conteo.put(clave, conteo.getOrDefault(clave, 0) + 1);
    }
    return conteo;
}

void main() {
    IO.println(contarFrecuencias(List.of("Python", "java", " python ", "C#", "Java")));
}
`,
        csharp: `static Dictionary<string, int> ContarFrecuencias(string[] items)
{
    var conteo = new Dictionary<string, int>();
    foreach (var raw in items)
    {
        var clave = raw.Trim().ToLowerInvariant();
        if (clave.Length == 0) continue;
        conteo[clave] = conteo.GetValueOrDefault(clave, 0) + 1;
    }
    return conteo;
}

var res = ContarFrecuencias(["Python", "java", " python ", "C#", "Java"]);
foreach (var par in res) Console.WriteLine($"{par.Key}: {par.Value}");
`,
      },
      solutionHint: "Normaliza cada elemento con `.strip().lower()`, salta si está vacío y acumula con `conteo.get(clave, 0) + 1`.",
      testCases: [
        {
          id: "m2-1-pub-1",
          name: "Agrupa sin distinguir mayúsculas ni espacios",
          description: "Debe contar python=2, java=2, c#=1 ignorando vacíos.",
          inputStdin: "",
          expectedStdoutContains: "'python': 2",
          pythonAssertion: "assert contar_frecuencias(['Python', 'java', ' python ', 'C#', 'Java', '']) == {'python': 2, 'java': 2, 'c#': 1}",
          isHidden: false,
        },
        {
          id: "m2-1-hid-1",
          name: "Lista vacía",
          description: "Lista vacía retorna diccionario vacío {}.",
          inputStdin: "",
          pythonAssertion: "assert contar_frecuencias([]) == {} and contar_frecuencias(['   ']) == {}",
          isHidden: true,
        },
      ],
    },
  },
  {
    slug: "manejo-de-errores-y-pruebas-pytest",
    moduleSlug: "m2-datos-errores-pruebas-python",
    sectionSlug: "s2-colecciones-y-calidad",
    order: 9,
    title: "Manejo de errores y pruebas con pytest",
    subtitle: "Captura excepciones específicas sin ocultar fallos y escribe aserciones automatizadas confiables.",
    language: "python",
    durationMin: 22,
    objectives: [
      "Lanzar excepciones explícitas (`ValueError`, `ZeroDivisionError`) ante contratos rotos.",
      "Capturar únicamente la excepción esperada en `try / except` evitando cláusulas vacías.",
      "Escribir pruebas unitarias estilo `pytest` cubriendo casos normales y casos borde.",
    ],
    glossarySlugs: ["excepcion", "prueba-unitaria", "asercion"],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: fallar rápido y con mensajes claros",
        body: "Si un cajero automático intenta dividir un pago entre 0 cuotas y el programa simplemente ignora el error devolviendo `0`, nadie sabrá que hubo un bug hasta que falte dinero en contabilidad. El software confiable detecta estados imposibles, lanza la excepción precisa y los prueba automáticamente.",
        realWorldExample:
          "Al convertir texto ingresado por un usuario a entero, capturas solo `ValueError` para mostrar un aviso amigable en vez de ocultar otros bugs del programa.",
      },
      formalize: {
        heading: "2. Formalizar: contratos, excepciones específicas y Arrange-Act-Assert",
        body: "Una función robusta valida sus precondiciones con `raise ValueError(...)` cuando recibe datos inválidos y el llamador maneja esa excepción de forma específica. Con `pytest`, cada prueba verifica una conducta concreta mediante `assert`.",
        keyRules: [
          "Nunca escribas `except:` desnudo: nombra siempre la clase exacta (`except ValueError:`).",
          "En pruebas unitarias sigue Arrange (preparar), Act (ejecutar) y Assert (comprobar).",
          "Prueba siempre el caso normal, el límite exacto y el caso de error esperado.",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: red de seguridad para refactorizar sin miedo",
        body: "Esta misma disciplina se traslada 1 a 1 a `JUnit 5` en Java 25 y `xUnit` en C# 14, donde los tests automáticos son la puerta obligatoria en CI antes de desplegar a producción.",
        engineeringTakeaway:
          "Un código sin pruebas funciona solo por coincidencia hasta el siguiente cambio.",
      },
    },
    primm: {
      predictPrompt:
        "Si llamamos `dividir_seguro(10, 0)` donde el bloque `except ZeroDivisionError:` retorna `None`, ¿qué imprime `print(dividir_seguro(10, 0))`?",
      predictOptions: [
        "None, porque la excepción ZeroDivisionError fue capturada de forma controlada",
        "0",
        "El programa se detiene con Traceback sin imprimir nada",
        "'Error'",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "Capturar explícitamente `ZeroDivisionError` intercepta la división por cero y ejecuta la ruta de recuperación devolviendo `None`.",
      runGoal: "Ejecuta la suite de pruebas integrada y verifica cómo todas las aserciones pasan.",
      investigateQuestions: [
        "¿Qué diferencia hay entre validar `if b == 0` y capturar `ZeroDivisionError`?",
        "¿Por qué es peligroso usar `except Exception:` sin registrar el error?",
      ],
      modifyTask: "Añade una nueva prueba `test_promedio_vacio` que compruebe que `promedio_notas([])` lanza `ValueError`.",
      makeTask: "Implementa `promedio_notas(notas)` para lanzar `ValueError` si la lista está vacía o tiene notas fuera de 0..100, y retornar el promedio redondeado a 2 decimales.",
    },
    exercise: {
      slug: "m2-errores-pytest",
      title: "Validación con excepciones y pruebas unitarias",
      language: "python",
      supportedLanguages: ["python", "java", "csharp"],
      instructions:
        "Implementa `dividir_seguro(a, b)` (devuelve `None` si `b == 0`, si no `round(a / b, 2)`) y `promedio_notas(notas)` (lanza `ValueError` si la lista está vacía o alguna nota < 0 o > 100).",
      defaultStdin: "",
      starterCode: {
        python: `def dividir_seguro(a: float, b: float) -> float | None:
    try:
        return round(a / b, 2)
    except ZeroDivisionError:
        return None


def promedio_notas(notas: list[float]) -> float:
    if not notas:
        raise ValueError("La lista de notas no puede estar vacía")
    for n in notas:
        if n < 0 or n > 100:
            raise ValueError(f"Nota fuera de rango: {n}")
    return round(sum(notas) / len(notas), 2)


# Mini suite estilo pytest
assert dividir_seguro(10, 2) == 5.0
assert dividir_seguro(10, 0) is None
assert promedio_notas([80, 90, 100]) == 90.0
print("Todas las pruebas locales pasaron correctamente")
`,
        java: `import java.util.*;

double promedioNotas(List<Double> notas) {
    if (notas.isEmpty()) throw new IllegalArgumentException("Lista vacía");
    double suma = 0;
    for (double n : notas) {
        if (n < 0 || n > 100) throw new IllegalArgumentException("Nota fuera de rango");
        suma += n;
    }
    return Math.round((suma / notas.size()) * 100.0) / 100.0;
}

void main() {
    IO.println("Promedio: " + promedioNotas(List.of(80.0, 90.0, 100.0)));
}
`,
        csharp: `static double PromedioNotas(double[] notas)
{
    if (notas.Length == 0) throw new ArgumentException("Lista vacía");
    double suma = 0;
    foreach (var n in notas)
    {
        if (n < 0 || n > 100) throw new ArgumentOutOfRangeException(nameof(notas));
        suma += n;
    }
    return Math.Round(suma / notas.Length, 2);
}

Console.WriteLine($"Promedio: {PromedioNotas([80, 90, 100])}");
`,
      },
      solutionHint: "En `promedio_notas`, comprueba primero `if not notas:` y luego que cada nota esté en `[0, 100]` antes de dividir.",
      testCases: [
        {
          id: "m2-2-pub-1",
          name: "División normal y división por cero",
          description: "dividir_seguro(10, 4) == 2.5 y dividir_seguro(5, 0) is None.",
          inputStdin: "",
          expectedStdoutContains: "pasaron correctamente",
          pythonAssertion: "assert dividir_seguro(10, 4) == 2.5 and dividir_seguro(5, 0) is None",
          isHidden: false,
        },
        {
          id: "m2-2-hid-1",
          name: "Excepción ante lista vacía o nota inválida",
          description: "promedio_notas debe lanzar ValueError con [] o nota 105.",
          inputStdin: "",
          pythonAssertion:
            "import pytest\nwith pytest.raises(ValueError):\n    promedio_notas([])\nwith pytest.raises(ValueError):\n    promedio_notas([80, 105])",
          isHidden: true,
        },
      ],
    },
  },

  // ===================== M3 PUENTE MULTI-LENGUAJE (3 LECCIONES) =====================
  {
    slug: "python-a-java-25-jep-512",
    moduleSlug: "m3-puente-multi-lenguaje",
    sectionSlug: "s3-transferencia-semantica",
    order: 10,
    title: "De Python 3.14 a Java 25 LTS (void main e IO.println)",
    subtitle: "Da el salto al tipado estático de Java 25 sin la ceremonia antigua de public static void main.",
    language: "java",
    durationMin: 22,
    objectives: [
      "Escribir programas compactos en Java 25 LTS utilizando JEP 512 (`void main()` e `IO.println()`).",
      "Traducir variables, condicionales, bucles y funciones de Python 3.14 a tipos estáticos de Java.",
      "Entender cómo el compilador `javac` detecta errores de tipo antes de ejecutar el programa.",
    ],
    glossarySlugs: ["jep-512-java-25", "tipado-estatico-vs-dinamico", "alcance-scope"],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: mismo algoritmo, cinturón de seguridad estático",
        body: "Durante años, el primer 'Hola Mundo' en Java exigía memorizar `public class`, `static`, `void` y `String[] args` antes de imprimir una sola línea. Con Java 25 LTS (JEP 512), esa barrera desaparece: escribes `void main() { IO.println(...); }` y te enfocas en lo importante: contratos de tipos verificados en compilación.",
        realWorldExample:
          "En Python descubres que pasaste un texto donde iba un número solo cuando la línea se ejecuta; en Java 25 el compilador te avisa antes incluso de arrancar la aplicación.",
      },
      formalize: {
        heading: "2. Formalizar: sintaxis compacta JEP 512 y reglas clave",
        body: "Al migrar desde Python a Java 25, cuatro cambios sintácticos explican el 90% del salto: bloques delimitados con `{ }`, punto y coma `;` al final de cada sentencia, declaración de tipo (o `var` inferido estáticamente) y firma explícita del tipo de retorno en métodos.",
        keyRules: [
          "Usa `void main()` como punto de entrada compacto y `IO.println(...)` para salida estándar en Java 25.",
          "`var` en Java infiere el tipo una sola vez en compilación; NO vuelve dinámica la variable.",
          "Los tipos primitivos (`int`, `double`, `boolean`) usan minúscula; las clases (`String`, `List`) usan Mayúscula.",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: listo para ecosistemas JVM de producción",
        body: "El salto mental de Python a Java 25 te abre la puerta a Spring Boot, Android, microservicios de alto rendimiento y código compartido con millones de ingenieros.",
        engineeringTakeaway:
          "Los errores del compilador Java no son obstáculos: son pruebas gratuitas que corren antes que tus usuarios.",
      },
    },
    primm: {
      predictPrompt:
        "En Java 25 (JEP 512), si declaras `var puntaje = 100;` y en la línea siguiente escribes `puntaje = \"cien\";`, ¿qué sucede?",
      predictOptions: [
        "Error de compilación: `var` fijó el tipo de puntaje como int",
        "Java cambia el tipo dinámicamente como Python",
        "Convierte 'cien' a 100 automáticamente",
        "Imprime null",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "`var` en Java realiza inferencia de tipo estático en compilación. `puntaje` es estrictamente `int` y rechaza recibir un `String`.",
      runGoal: "Cambia la pestaña del editor a Java 25 (o revisa la equivalencia con Python) y ejecuta el método `clasificarNota`.",
      investigateQuestions: [
        "¿Por qué `IO.println` funciona en Java 25 sin escribir ningún `import`?",
        "¿Qué error produce olvidar el `;` al final de una sentencia en Java?",
      ],
      modifyTask: "Añade una llamada adicional con nota `95` y observa la salida formateada.",
      makeTask: "Asegúrate de que `clasificarNota(int nota)` devuelva `'Sobresaliente'` (>= 90), `'Aprobado'` (>= 70) o `'Refuerzo'` (< 70).",
    },
    exercise: {
      slug: "m3-python-a-java-25",
      title: "Primer programa compacto en Java 25 LTS (JEP 512)",
      language: "java",
      supportedLanguages: ["java", "python", "csharp"],
      instructions:
        "Completa el programa en Java 25 usando `void main()` e `IO.println(...)` para clasificar notas (`>= 90` Sobresaliente, `>= 70` Aprobado, `< 70` Refuerzo) e imprimir el resultado de `92` y `65`.",
      defaultStdin: "",
      starterCode: {
        python: `def clasificar_nota(nota: int) -> str:
    if nota >= 90:
        return "Sobresaliente"
    if nota >= 70:
        return "Aprobado"
    return "Refuerzo"


print(f"92 -> {clasificar_nota(92)}")
print(f"65 -> {clasificar_nota(65)}")
`,
        java: `String clasificarNota(int nota) {
    if (nota >= 90) {
        return "Sobresaliente";
    }
    if (nota >= 70) {
        return "Aprobado";
    }
    return "Refuerzo";
}

void main() {
    var primera = clasificarNota(92);
    var segunda = clasificarNota(65);
    IO.println("92 -> " + primera);
    IO.println("65 -> " + segunda);
}
`,
        csharp: `static string ClasificarNota(int nota) =>
    nota switch
    {
        >= 90 => "Sobresaliente",
        >= 70 => "Aprobado",
        _     => "Refuerzo"
    };

Console.WriteLine($"92 -> {ClasificarNota(92)}");
Console.WriteLine($"65 -> {ClasificarNota(65)}");
`,
      },
      solutionHint: "Usa llaves `{ }` alrededor de los bloques y `;` al final de cada sentencia. Imprime con `IO.println(...)`.",
      testCases: [
        {
          id: "m3-1-pub-1",
          name: "Clasifica nota 92 como Sobresaliente",
          description: "La salida debe incluir '92 -> Sobresaliente'.",
          inputStdin: "",
          expectedStdoutContains: "92 -> Sobresaliente",
          pythonAssertion: "assert clasificar_nota(92) == 'Sobresaliente'",
          isHidden: false,
        },
        {
          id: "m3-1-hid-1",
          name: "Clasifica nota 65 como Refuerzo",
          description: "La salida debe incluir '65 -> Refuerzo'.",
          inputStdin: "",
          expectedStdoutContains: "65 -> Refuerzo",
          pythonAssertion: "assert clasificar_nota(65) == 'Refuerzo' and clasificar_nota(70) == 'Aprobado'",
          isHidden: true,
        },
      ],
    },
  },
  {
    slug: "python-a-csharp-14-dotnet-10",
    moduleSlug: "m3-puente-multi-lenguaje",
    sectionSlug: "s3-transferencia-semantica",
    order: 11,
    title: "De Python 3.14 a C# 14 (.NET 10 y tipos valor/referencia)",
    subtitle: "Domina top-level statements, pattern matching, `struct` vs. `class` y `record` en .NET 10.",
    language: "csharp",
    durationMin: 22,
    objectives: [
      "Escribir programas modernos en C# 14 (.NET 10) aprovechando top-level statements e interpolación `$\"...\"`.",
      "Predecir exactamente la diferencia de memoria entre tipos valor (`struct`) y tipos referencia (`class`).",
      "Utilizar expresiones `switch` y `record` para modelar datos inmutables con elegancia.",
    ],
    glossarySlugs: ["tipo-valor-vs-referencia", "tipado-estatico-vs-dinamico", "inmutabilidad"],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: fotocopia vs. documento compartido en C#",
        body: "En Python casi todo se comporta como una referencia a un objeto en el montón. En C# 14 tienes control directo sobre la memoria: puedes definir un `struct` (tipo valor: asignar entrega una fotocopia independiente) o una `class` (tipo referencia: asignar comparte el enlace al mismo objeto).",
        realWorldExample:
          "Un punto 2D `(X, Y)` o un monto monetario suele ser `record struct` (valor ligero sin presión al recolector de basura), mientras una cuenta bancaria viva con historial suele ser `class`.",
      },
      formalize: {
        heading: "2. Formalizar: sintaxis limpia de C# 14 en .NET 10",
        body: "C# 14 combina la expresividad que ya amas de Python (interpolación `$\"{x}\"`, top-level statements sin `Main` manual, colecciones `[1, 2, 3]`) con tipado estático fuerte y alto rendimiento de .NET 10.",
        keyRules: [
          "Convención oficial en C#: métodos y propiedades en `PascalCase`, variables locales en `camelCase`.",
          "En `struct`, `var b = a; b.X = 99;` NO modifica `a.X` porque se copió el valor completo.",
          "En `class`, `var b = a; b.X = 99;` SÍ modifica `a.X` porque comparten instancia en el montón.",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: control de memoria sin perder legibilidad",
        body: "Entender valor vs. referencia en C# 14 te vuelve inmediatamente más fuerte en desarrollo de APIs ASP.NET Core, videojuegos (Unity/Godot) y sistemas de alto rendimiento.",
        engineeringTakeaway:
          "Conocer si un tipo se copia por valor o por referencia te permite razonar sobre mutaciones y rendimiento con precisión.",
      },
    },
    primm: {
      predictPrompt:
        "En C#, `Coordenada` es un `struct`. Si haces `var p1 = new Coordenada(2, 3); var p2 = p1; p2.X = 99;`, ¿cuánto vale `p1.X`?",
      predictOptions: [
        "2, porque struct es tipo valor y p2 recibió una copia independiente",
        "99, porque comparten referencia",
        "0, porque se reinicia",
        "Error de compilación",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "Los `struct` en C# son tipos valor: la asignación `p2 = p1` duplica todos sus campos en memoria, manteniendo `p1` intacto.",
      runGoal: "Revisa y ejecuta la demostración de `struct` vs `class` en C# 14.",
      investigateQuestions: [
        "¿Qué cambia si reemplazas la palabra `struct` por `class` en `Coordenada`?",
        "¿Cómo se compara `$\"Valor: {x}\"` de C# con `f\"Valor: {x}\"` de Python?",
      ],
      modifyTask: "Añade un `record` inmutable `Estudiante(string Nombre, int Puntos)` e imprímelo.",
      makeTask: "Verifica que la salida muestre claramente `Valor original X: 2` y `Copia X: 99`.",
    },
    exercise: {
      slug: "m3-python-a-csharp-14",
      title: "Tipos valor vs. referencia en C# 14 (.NET 10)",
      language: "csharp",
      supportedLanguages: ["csharp", "python", "java"],
      instructions:
        "Observa y completa el ejemplo en C# 14 demostrando que mutar la copia de un `struct` no altera el original, mientras mutar una `List<string>` compartida sí se refleja en ambas variables.",
      defaultStdin: "",
      starterCode: {
        python: `from dataclasses import dataclass

@dataclass
class Coordenada:
    x: int
    y: int

p1 = Coordenada(2, 3)
p2 = Coordenada(p1.x, p1.y)  # copia explícita en Python
p2.x = 99
print(f"Valor original X: {p1.x} | Copia X: {p2.x}")
`,
        java: `record Coordenada(int x, int y) {}

void main() {
    var p1 = new Coordenada(2, 3);
    var p2 = new Coordenada(99, p1.y());
    IO.println("Valor original X: " + p1.x() + " | Copia X: " + p2.x());
}
`,
        csharp: `var p1 = new Coordenada(2, 3);
var p2 = p1; // Copia por valor porque es struct
p2.X = 99;

Console.WriteLine($"Valor original X: {p1.X} | Copia X: {p2.X}");

struct Coordenada(int x, int y)
{
    public int X = x;
    public int Y = y;
}
`,
      },
      solutionHint: "Mantén `Coordenada` como `struct` para preservar la copia independiente por valor en C# 14.",
      testCases: [
        {
          id: "m3-2-pub-1",
          name: "Preserva valor original X = 2",
          description: "Debe imprimir 'Valor original X: 2 | Copia X: 99'.",
          inputStdin: "",
          expectedStdoutContains: "Valor original X: 2 | Copia X: 99",
          pythonAssertion: "assert p1.x == 2 and p2.x == 99",
          isHidden: false,
        },
        {
          id: "m3-2-hid-1",
          name: "Verifica copia independiente",
          description: "La copia no debe mutar la instancia original.",
          inputStdin: "",
          expectedStdoutContains: "Copia X: 99",
          pythonAssertion: "assert p1.x != p2.x",
          isHidden: true,
        },
      ],
    },
  },
  {
    slug: "laboratorio-falsos-amigos-fcc",
    moduleSlug: "m3-puente-multi-lenguaje",
    sectionSlug: "s3-transferencia-semantica",
    order: 12,
    title: "Laboratorio de Falsos Amigos: /, ==, alcance y colecciones",
    subtitle: "Neutraliza las 4 trampas más costosas al moverte entre Python 3.14, Java 25 y C# 14.",
    language: "java",
    durationMin: 25,
    objectives: [
      "Detectar y corregir división entera silenciosa (`5 / 2`) al pasar de Python a Java y C#.",
      "Comparar cadenas correctamente (`.equals()` en Java vs `==` en Python y C#).",
      "Predecir diferencias de alcance de bloque `{ }` y colecciones tipadas entre los 3 lenguajes.",
    ],
    glossarySlugs: [
      "falso-amigo",
      "division-entera",
      "igualdad-identidad-vs-valor",
      "alcance-scope",
      "lista-coleccion",
    ],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: cuando dos lenguajes usan el mismo símbolo para cosas distintas",
        body: "El mayor error de un desarrollador que aprende su segundo lenguaje NO es olvidar la sintaxis nueva (el compilador te la recuerda al instante), sino confiar en operadores que se ven idénticos pero hacen otra cosa en silencio.",
        realWorldExample:
          "En Python `aciertos / total` devuelve `0.75` cuando es `3 / 4`. Si copias esa fórmula tal cual a Java o C# con enteros `int`, obtienes `0` y el programa compila sin advertencias.",
      },
      formalize: {
        heading: "2. Formalizar: los 4 Falsos Amigos (FCC) críticos",
        body: "Inspecciona las 4 Tarjetas de Falso Amigo en esta lección: (1) operador `/` entero vs. flotante, (2) `==` en `String` en Java vs. Python/C#, (3) variables creadas dentro de `if`/`for` frente al alcance de llaves `{ }`, y (4) listas heterogéneas dinámicas vs. genéricos `ArrayList<T>`/`List<T>`.",
        keyRules: [
          "En Java y C#, promueve al menos un operando a decimal (`(double) a / b` o `a * 1.0 / b`) si quieres división real.",
          "En Java compara SIEMPRE texto con `Objects.equals(a, b)` o `\"ok\".equals(a)`, nunca con `==`.",
          "En Java y C#, si necesitas usar una variable después de un `if`, declárala ANTES del bloque `{ }`.",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: ingeniero políglota con criterio",
        body: "Con estas cuatro inmunidades incorporadas a tu modelo mental, puedes alternar entre Python, Java 25 y C# 14 en proyectos reales sin caer en bugs silenciosos.",
        engineeringTakeaway:
          "No asumas nunca que un símbolo compartido conserva la misma semántica entre ecosistemas.",
      },
    },
    falseFriends: [
      {
        id: "fcc-division",
        title: "Falso Amigo #1: El operador de división /",
        concept: "División flotante vs. truncamiento entero",
        trapSummary:
          "Escribir `5 / 2` devuelve `2.5` en Python, pero devuelve `2` (descartando decimales) en Java y C# si ambos operandos son `int`.",
        pythonCode: "aciertos = 3\ntotal = 4\nporcentaje = (aciertos / total) * 100  # 75.0",
        pythonBehavior: "`/` siempre produce `float` (`0.75`); para división entera existe `//`.",
        javaCode: "int aciertos = 3, total = 4;\ndouble porcentaje = ((double) aciertos / total) * 100; // 75.0",
        javaBehavior: "`3 / 4` entre `int` evalúa `0`. Convertir a `(double)` evita la pérdida.",
        csharpCode: "int aciertos = 3, total = 4;\ndouble porcentaje = ((double)aciertos / total) * 100; // 75.0",
        csharpBehavior: "Igual que Java: `int / int` trunca a `0`; exige cast a `double` o literal `4.0`.",
        ruleOfThumb: "Siempre que dividas enteros buscando decimales en Java o C#, convierte primero un operando a `double`.",
      },
      {
        id: "fcc-string-equality",
        title: "Falso Amigo #2: Igualdad == en cadenas de texto",
        concept: "Valor del texto vs. identidad de instancia",
        trapSummary:
          "En Java `a == b` compara direcciones de memoria, NO el texto; funciona a veces con literales del String Pool y falla con entradas reales.",
        pythonCode: "entrada = input().strip()\nif entrada == 'admin':\n    print('Acceso')",
        pythonBehavior: "`==` compara contenido del texto; `is` compara identidad en memoria.",
        javaCode: "var entrada = new String(\"admin\");\nif (\"admin\".equals(entrada)) {\n    IO.println(\"Acceso\");\n}",
        javaBehavior: "`entrada == \"admin\"` sería `false`! Usa siempre `.equals()` o `Objects.equals()`.",
        csharpCode: "var entrada = new string(\"admin\");\nif (entrada == \"admin\")\n    Console.WriteLine(\"Acceso\");",
        csharpBehavior: "C# sobrecarga `==` en `string` para comparar contenido carácter por carácter.",
        ruleOfThumb: "En Java, jamás uses `==` para comparar `String` u objetos: usa `Objects.equals(a, b)`.",
      },
      {
        id: "fcc-block-scope",
        title: "Falso Amigo #3: Alcance de bloques { }",
        concept: "Alcance de función vs. alcance de bloque",
        trapSummary:
          "En Python una variable definida dentro de un `if` sobrevive al terminar el `if`; en Java y C# muere al cerrar `}`.",
        pythonCode: "if nota >= 70:\n    mensaje = 'Aprobado'\nprint(mensaje)  # funciona en Python",
        pythonBehavior: "Solo funciones, clases y comprensiones crean alcance nuevo en Python.",
        javaCode: "String mensaje = \"Pendiente\";\nif (nota >= 70) { mensaje = \"Aprobado\"; }\nIO.println(mensaje);",
        javaBehavior: "Declarar `String mensaje` dentro del `if` impide leerla fuera de `{ }`.",
        csharpCode: "string mensaje = \"Pendiente\";\nif (nota >= 70) { mensaje = \"Aprobado\"; }\nConsole.WriteLine(mensaje);",
        csharpBehavior: "Cada par `{ }` delimita un ámbito léxico estricto igual que en Java.",
        ruleOfThumb: "Declara la variable antes del `if` (o usa expresión condicional/switch) en Java y C#.",
      },
      {
        id: "fcc-collections",
        title: "Falso Amigo #4: Colecciones dinámicas y tipos",
        concept: "Listas heterogéneas vs. genéricos tipados",
        trapSummary:
          "Las listas de Python mezclan tipos y crecen con `.append()`; en Java y C# los arreglos tienen tamaño fijo y las listas dinámicas son genéricas tipadas.",
        pythonCode: "datos = [10, 20]\ndatos.append(30)\nprint(len(datos))",
        pythonBehavior: "`list` es dinámica y usa `len(datos)` y `.append()`.",
        javaCode: "var datos = new ArrayList<Integer>(List.of(10, 20));\ndatos.add(30);\nIO.println(datos.size());",
        javaBehavior: "Usa `ArrayList<Integer>` (no `int` primitivo), `.add()` y `.size()`.",
        csharpCode: "var datos = new List<int> { 10, 20 };\ndatos.Add(30);\nConsole.WriteLine(datos.Count);",
        csharpBehavior: "Soporta genéricos con primitivos (`List<int>`), `.Add()` y propiedad `.Count`.",
        ruleOfThumb: "Memoriza el trío de longitud: `len(x)` (Python) · `x.size()` (Java) · `x.Count` (C#).",
      },
    ],
    primm: {
      predictPrompt:
        "En Java 25, dado `int correctas = 3; int total = 4; double pct = (correctas / total) * 100;`, ¿qué imprime `IO.println(pct)`?",
      predictOptions: [
        "0.0 (trampa de división entera antes de convertir a double)",
        "75.0",
        "75",
        "Error de compilación",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "`correctas / total` se evalúa primero como `int / int` resultando `0`; multiplicar por `100` sigue siendo `0` y al guardarse en `double` se convierte en `0.0`.",
      runGoal: "Alterna entre Python, Java 25 y C# 14 en el editor y compara cómo las tres versiones obtienen `75.0%` sin caer en la trampa.",
      investigateQuestions: [
        "¿Qué pasa en Java si reemplazas `Objects.equals(clave, \"ok\")` por `clave == \"ok\"` con `new String(\"ok\")`?",
        "¿Por qué en C# `List<int>` sí acepta `int` mientras en Java debes escribir `ArrayList<Integer>`?",
      ],
      modifyTask: "Cambia `aciertos = 7` y `total = 8` en tu lenguaje elegido y verifica que imprime `87.5%`.",
      makeTask: "Asegúrate de que `calcular_porcentaje(aciertos, total)` devuelva el porcentaje con 1 decimal exacto (y `0.0` si `total == 0`).",
    },
    exercise: {
      slug: "m3-laboratorio-falsos-amigos",
      title: "Porcentaje exacto libre de Falsos Amigos",
      language: "java",
      supportedLanguages: ["java", "python", "csharp"],
      instructions:
        "Implementa el cálculo de porcentaje exacto (`aciertos` sobre `total`) evitando la división entera silenciosa y comprobando que la comparación de textos funciona por contenido.",
      defaultStdin: "",
      starterCode: {
        python: `def calcular_porcentaje(aciertos: int, total: int) -> float:
    if total <= 0:
        return 0.0
    return round((aciertos / total) * 100, 1)


estado = "aprobado"
print(f"Porcentaje: {calcular_porcentaje(3, 4)}% | Coincide: {estado == 'aprobado'}")
`,
        java: `import java.util.Objects;

double calcularPorcentaje(int aciertos, int total) {
    if (total <= 0) return 0.0;
    return Math.round(((double) aciertos / total) * 1000.0) / 10.0;
}

void main() {
    var estado = new String("aprobado");
    boolean coincide = Objects.equals(estado, "aprobado");
    IO.println("Porcentaje: " + calcularPorcentaje(3, 4) + "% | Coincide: " + coincide);
}
`,
        csharp: `static double CalcularPorcentaje(int aciertos, int total)
{
    if (total <= 0) return 0.0;
    return Math.Round(((double)aciertos / total) * 100.0, 1);
}

var estado = new string("aprobado");
bool coincide = estado == "aprobado";
Console.WriteLine($"Porcentaje: {CalcularPorcentaje(3, 4):F1}% | Coincide: {coincide}");
`,
      },
      solutionHint: "Convierte `aciertos` a `(double)` antes de dividir por `total` en Java/C# y usa `Objects.equals` en Java.",
      testCases: [
        {
          id: "m3-3-pub-1",
          name: "3 de 4 produce 75.0%",
          description: "Debe evitar truncamiento entero y emitir 75.0%.",
          inputStdin: "",
          expectedStdoutContains: "75.0%",
          pythonAssertion: "assert calcular_porcentaje(3, 4) == 75.0",
          isHidden: false,
        },
        {
          id: "m3-3-hid-1",
          name: "Protección de total cero y decimales exactos",
          description: "total == 0 retorna 0.0 y 7/8 retorna 87.5.",
          inputStdin: "",
          pythonAssertion: "assert calcular_porcentaje(7, 8) == 87.5 and calcular_porcentaje(1, 0) == 0.0",
          isHidden: true,
        },
      ],
    },
  },
];
