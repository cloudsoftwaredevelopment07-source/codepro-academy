import type { Lesson } from "@/content/schemas";

export const LESSONS_M0_M1: Lesson[] = [
  // ===================== M0 (3 LECCIONES) =====================
  {
    slug: "pensamiento-computacional-y-descomposicion",
    moduleSlug: "m0-pensamiento-computacional",
    sectionSlug: "s0-fundamentos-mentales",
    order: 1,
    title: "Pensamiento Computacional y Descomposición",
    subtitle: "Cómo transformar un problema ambiguo en pasos precisos, ordenados y verificables.",
    language: "python",
    durationMin: 14,
    objectives: [
      "Dividir un problema cotidiano en entradas, transformaciones y salidas verificables.",
      "Distinguir instrucciones ambiguas de pasos deterministas que una máquina puede ejecutar.",
      "Ejecutar tu primer script con descomposición limpia en Python 3.14.",
    ],
    glossarySlugs: ["algoritmo", "descomposicion", "expresion-vs-sentencia"],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: del mundo cotidiano al problema preciso",
        body: "Imagina que organizas la entrega de boletos para un taller con 80 asistentes. Si le dices a un asistente 'revisa que todo esté en orden', cada persona interpretará algo distinto. En ingeniería, programar empieza mucho antes de tocar el teclado: consiste en quitar ambigüedad dividiendo el reto grande en tareas pequeñas con reglas exactas.",
        realWorldExample:
          "En lugar de 'calcular factura', descompones en: (1) leer precio unitario y cantidad, (2) calcular subtotal, (3) aplicar descuento si supera el umbral y (4) sumar impuesto.",
      },
      formalize: {
        heading: "2. Formalizar: entradas, proceso determinista y salida",
        body: "Un algoritmo es una secuencia finita y ordenada de pasos que convierte entradas concretas en una salida predecible. Cada paso debe tener una sola responsabilidad clara (descomposición) para que puedas probarlo y corregirlo sin romper el resto del sistema.",
        keyRules: [
          "Identifica siempre qué datos entran (entradas) y qué resultado exacto debe salir (salidas).",
          "Si un paso contiene la palabra 'y' haciendo dos trabajos diferentes, probablemente conviene dividirlo en dos pasos o funciones.",
          "Verifica casos límite desde el inicio: ¿qué pasa si la cantidad es 0 o el precio tiene decimales?",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: tu hábito profesional desde el día uno",
        body: "Los ingenieros senior no memorizan miles de líneas; descomponen sistemas complejos en piezas pequeñas y comprobables. Cuando divides bien un problema, escribirlo en Python, Java o C# se convierte en traducir un plano claro.",
        engineeringTakeaway:
          "Piensa primero en flujo de datos (Entrada → Transformación → Salida) y después elige la sintaxis del lenguaje.",
      },
    },
    subgoals: [
      { step: "1. Definir entradas", explanation: "Declara los valores conocidos del problema con nombres descriptivos." },
      { step: "2. Calcular pasos intermedios", explanation: "Separa subtotal, descuento e impuesto en variables claras." },
      { step: "3. Emitir salida verificable", explanation: "Muestra el resultado con formato consistente para validar." },
    ],
    primm: {
      predictPrompt:
        "Observa el código inicial de la derecha: `subtotal = precio * cantidad` con `precio = 25` y `cantidad = 4`, y luego un descuento de `10%`. ¿Qué imprimirá exactamente la última línea?",
      predictOptions: [
        "Total a pagar: 90.0",
        "Total a pagar: 100",
        "Total a pagar: 90",
        "Error porque 0.10 es decimal",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "Al multiplicar `100 * 0.10` en Python se obtiene el flotante `10.0`, y `100 - 10.0` produce el flotante `90.0`.",
      runGoal:
        "Ejecuta el código sin modificarlo y comprueba si tu predicción coincide con la salida real de consola.",
      investigateQuestions: [
        "¿Por qué separamos `subtotal` y `descuento` en lugar de escribir toda la fórmula en una sola línea?",
        "¿Qué cambia si `cantidad` pasa de `4` a `0`?",
      ],
      modifyTask:
        "Cambia `cantidad` a `6` y aplica un impuesto adicional del `15%` sobre el monto después del descuento.",
      makeTask:
        "Implementa la función `total_pedido(precio, cantidad, descuento_pct)` que retorne el total redondeado a 2 decimales y pruébala con el calificador.",
    },
    exercise: {
      slug: "m0-total-pedido",
      title: "Descomposición de un cálculo de pedido",
      language: "python",
      supportedLanguages: ["python", "java", "csharp"],
      instructions:
        "Completa la función `total_pedido(precio, cantidad, descuento_pct)` para calcular el subtotal, restar el porcentaje de descuento (`descuento_pct` entre 0 y 100) y devolver el monto final redondeado a 2 decimales.",
      defaultStdin: "",
      starterCode: {
        python: `def total_pedido(precio: float, cantidad: int, descuento_pct: float) -> float:
    subtotal = precio * cantidad
    descuento = subtotal * (descuento_pct / 100)
    return round(subtotal - descuento, 2)


precio = 25
cantidad = 4
total = total_pedido(precio, cantidad, 10)
print(f"Total a pagar: {total}")
`,
        java: `double totalPedido(double precio, int cantidad, double descuentoPct) {
    double subtotal = precio * cantidad;
    double descuento = subtotal * (descuentoPct / 100.0);
    return Math.round((subtotal - descuento) * 100.0) / 100.0;
}

void main() {
    var total = totalPedido(25.0, 4, 10.0);
    IO.println("Total a pagar: " + total);
}
`,
        csharp: `static double TotalPedido(double precio, int cantidad, double descuentoPct)
{
    double subtotal = precio * cantidad;
    double descuento = subtotal * (descuentoPct / 100.0);
    return Math.Round(subtotal - descuento, 2);
}

var total = TotalPedido(25.0, 4, 10.0);
Console.WriteLine($"Total a pagar: {total:F1}");
`,
      },
      solutionHint: "Calcula primero subtotal = precio * cantidad, luego descuento = subtotal * (descuento_pct / 100) y retorna round(subtotal - descuento, 2).",
      testCases: [
        {
          id: "m0-1-pub-1",
          name: "Pedido base con 10% de descuento",
          description: "4 unidades de 25 con 10% de descuento deben dar 90.0.",
          inputStdin: "",
          expectedStdoutContains: "90.0",
          pythonAssertion: "assert total_pedido(25, 4, 10) == 90.0",
          isHidden: false,
        },
        {
          id: "m0-1-pub-2",
          name: "Sin descuento",
          description: "Descuento 0% conserva el subtotal íntegro.",
          inputStdin: "",
          pythonAssertion: "assert total_pedido(12.5, 2, 0) == 25.0",
          isHidden: false,
        },
        {
          id: "m0-1-hid-1",
          name: "Cantidad cero (caso borde)",
          description: "Un pedido con cantidad 0 debe devolver 0.0.",
          inputStdin: "",
          pythonAssertion: "assert total_pedido(99.9, 0, 20) == 0.0",
          isHidden: true,
        },
      ],
    },
  },
  {
    slug: "la-maquina-nocional-pila-y-monton",
    moduleSlug: "m0-pensamiento-computacional",
    sectionSlug: "s0-fundamentos-mentales",
    order: 2,
    title: "La Máquina Nocional: Pila vs. Montón y Referencias",
    subtitle: "Visualiza qué ocurre realmente dentro de la memoria cada vez que creas o copias datos.",
    language: "python",
    durationMin: 16,
    objectives: [
      "Explicar qué guarda la Pila (marcos de ejecución) y qué vive en el Montón (objetos).",
      "Predecir cuándo dos nombres apuntan al mismo objeto compartido (aliasing).",
      "Evitar mutaciones accidentales copiando estructuras de forma explícita.",
    ],
    glossarySlugs: ["maquina-nocional", "pila-y-monton", "referencia", "inmutabilidad"],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: la torre de bandejas y la bodega",
        body: "Cuando ejecutas un programa, la computadora no mezcla todos los datos en una bolsa desordenada. Usa dos zonas complementarias: una Pila (como una torre de bandejas donde cada función abierta pone su propia hoja de notas encima y la retira al terminar) y un Montón (una bodega con casilleros donde viven los objetos grandes como listas y registros).",
        realWorldExample:
          "Si escribes en tu libreta el número de casillero #402 y le pasas ese mismo número a un colega, ambos abren el mismo casillero. Si él mete un libro dentro, tú también lo verás ahí.",
      },
      formalize: {
        heading: "2. Formalizar: referencias, identidad y copia superficial",
        body: "En Python todos los objetos residen en el montón y las variables en el marco de pila almacenan referencias a ellos. Asignar `copia = original` en una lista NO crea una segunda lista: crea una segunda flecha hacia el mismo objeto. Para obtener un objeto independiente debes copiar explícitamente (`original.copy()` o `list(original)`).",
        keyRules: [
          "Usa `id(x)` o `a is b` en Python para verificar si dos variables señalan al mismo objeto en memoria.",
          "Los objetos inmutables (`int`, `str`, `tuple`) nunca pueden alterarse in-place; reasignar solo mueve la flecha.",
          "Las estructuras mutables (`list`, `dict`) compartidas reflejan cambios en todas las referencias que apunten a ellas.",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: depuración predictiva en tres lenguajes",
        body: "Este mismo mapa Pila/Montón explica por qué en Java un `ArrayList` compartido muta en ambos lados y por qué en C# existe una diferencia crucial entre `class` (montón) y `struct` (valor en pila).",
        engineeringTakeaway:
          "Antes de mutar una colección recibida, pregúntate: ¿soy dueño exclusivo de este objeto o alguien más conserva una referencia hacia él?",
      },
    },
    primm: {
      predictPrompt:
        "Si ejecutamos `carrito_a = ['Python']`, `carrito_b = carrito_a`, `carrito_b.append('Java')`, ¿qué contendrá `carrito_a` al final?",
      predictOptions: [
        "['Python', 'Java'] porque ambas variables apuntan a la misma lista",
        "['Python'] porque solo modificamos carrito_b",
        "['Java'] porque se sobrescribe el valor anterior",
        "Error de memoria al compartir listas",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "`carrito_b = carrito_a` copia la referencia, no la lista. Mutar `carrito_b` altera el único objeto lista en el montón.",
      runGoal: "Ejecuta el experimento y observa la diferencia entre asignar por referencia y crear `.copy()`.",
      investigateQuestions: [
        "¿Qué devuelve `carrito_a is carrito_b` frente a `carrito_a is carrito_seguro`?",
        "¿Por qué con un texto (`str`) no ocurre la misma mutación compartida?",
      ],
      modifyTask: "Añade `'C#'` únicamente a `carrito_seguro` y verifica que `carrito_a` permanece intacto.",
      makeTask:
        "Completa `agregar_sin_mutar(lista, elemento)` para devolver una NUEVA lista con el elemento agregado sin alterar la lista original.",
    },
    exercise: {
      slug: "m0-copia-segura",
      title: "Agregar elementos sin mutar la referencia original",
      language: "python",
      supportedLanguages: ["python", "java", "csharp"],
      instructions:
        "Implementa `agregar_sin_mutar(lista, elemento)` de modo que retorne una nueva lista con `elemento` al final, dejando intacta la lista recibida como argumento.",
      defaultStdin: "",
      starterCode: {
        python: `def agregar_sin_mutar(lista: list[str], elemento: str) -> list[str]:
    copia = lista.copy()
    copia.append(elemento)
    return copia


carrito_a = ["Python"]
carrito_b = carrito_a
carrito_b.append("Java")
carrito_seguro = agregar_sin_mutar(carrito_a, "C#")

print("Compartido:", carrito_a)
print("Seguro:", carrito_seguro)
print("¿Mismo objeto?:", carrito_a is carrito_seguro)
`,
        java: `import java.util.*;

List<String> agregarSinMutar(List<String> lista, String elemento) {
    var copia = new ArrayList<>(lista);
    copia.add(elemento);
    return copia;
}

void main() {
    var base = new ArrayList<>(List.of("Python", "Java"));
    var segura = agregarSinMutar(base, "C#");
    IO.println("Original: " + base);
    IO.println("Segura: " + segura);
}
`,
        csharp: `static List<string> AgregarSinMutar(List<string> lista, string elemento)
{
    var copia = new List<string>(lista) { elemento };
    return copia;
}

var baseList = new List<string> { "Python", "Java" };
var segura = AgregarSinMutar(baseList, "C#");
Console.WriteLine($"Original: [{string.Join(", ", baseList)}]");
Console.WriteLine($"Segura: [{string.Join(", ", segura)}]");
`,
      },
      solutionHint: "Usa `lista.copy()` o `[*lista, elemento]` para crear una nueva instancia en el montón antes de añadir.",
      testCases: [
        {
          id: "m0-2-pub-1",
          name: "Agrega el nuevo elemento al final",
          description: "Debe incluir el nuevo elemento manteniendo los previos.",
          inputStdin: "",
          expectedStdoutContains: "Seguro: ['Python', 'Java', 'C#']",
          pythonAssertion: "orig = ['a']; res = agregar_sin_mutar(orig, 'b'); assert res == ['a', 'b']",
          isHidden: false,
        },
        {
          id: "m0-2-pub-2",
          name: "No muta la lista original",
          description: "La lista original debe seguir igual y ser otro objeto en memoria.",
          inputStdin: "",
          pythonAssertion: "orig = ['a']; res = agregar_sin_mutar(orig, 'b'); assert orig == ['a'] and res is not orig",
          isHidden: false,
        },
        {
          id: "m0-2-hid-1",
          name: "Funciona con lista vacía",
          description: "Debe funcionar sobre [].",
          inputStdin: "",
          pythonAssertion: "orig = []; res = agregar_sin_mutar(orig, 'x'); assert res == ['x'] and orig == []",
          isHidden: true,
        },
      ],
    },
  },
  {
    slug: "primer-algoritmo-paso-a-paso-parsons",
    moduleSlug: "m0-pensamiento-computacional",
    sectionSlug: "s0-fundamentos-mentales",
    order: 3,
    title: "Primer Algoritmo paso a paso (Problema de Parsons)",
    subtitle: "Ordena bloques reales de código con su indentación exacta antes de escribir desde cero.",
    language: "python",
    durationMin: 15,
    objectives: [
      "Ordenar instrucciones algorítmicas respetando dependencias de datos (inicializar → procesar → retornar).",
      "Aplicar niveles de indentación para expresar bloques dependientes de condiciones y ciclos.",
      "Detectar distractores con errores lógicos sutiles.",
    ],
    glossarySlugs: ["algoritmo", "condicional", "bucle-for", "subgoal-labeling"],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: ordenar antes de redactar",
        body: "Cuando aprendes un idioma nuevo, primero armas frases con piezas ya conocidas antes de redactar ensayos desde una hoja en blanco. En ciencias de la computación, esa técnica se llama Problema de Parsons: te permite concentrarte 100% en la lógica y la estructura sin pelear todavía con errores tipográficos.",
        realWorldExample:
          "Para contar cuántos estudiantes aprobaron con nota >= 70, primero pones el contador en 0, luego revisas cada nota, incrementas solo si cumple la regla y al final entregas el total.",
      },
      formalize: {
        heading: "2. Formalizar: orden de ejecución e indentación",
        body: "En Python la indentación (4 espacios por nivel) define qué instrucciones pertenecen al cuerpo de una función, de un bucle `for` o de un `if`. Si colocas `return` indentado dentro del bucle, el algoritmo se detendrá en la primera nota sin revisar el resto.",
        keyRules: [
          "Inicializa los acumuladores ANTES de iniciar el bucle.",
          "Indenta dentro del `for` solo las operaciones que deben repetirse por cada elemento.",
          "Coloca el `return` alineado con el `for` (fuera del bucle) para devolver el conteo final completo.",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: de bloques ordenados a código fluido",
        body: "Superar problemas de Parsons entrena tu ojo para leer cualquier código de equipo y detectar al instante errores de alcance o de orden en revisiones de Pull Requests.",
        engineeringTakeaway:
          "Un solo nivel de indentación mal puesto puede cambiar por completo la semántica de un algoritmo aunque las líneas individuales sean idénticas.",
      },
    },
    primm: {
      predictPrompt:
        "En un algoritmo que cuenta aprobados (`nota >= 70`) en `[85, 60, 92, 70]`, ¿qué pasa si `return aprobados` queda indentado DENTRO del bucle `for`?",
      predictOptions: [
        "Devuelve 1 al revisar el primer número (85) y nunca analiza los demás",
        "Devuelve 3 normalmente",
        "Lanza SyntaxError",
        "Se queda en bucle infinito",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "`return` termina inmediatamente la ejecución de la función. Si está dentro del `for`, saldrá en la primera iteración.",
      runGoal: "Resuelve primero el Problema de Parsons ordenando e indentando los bloques y luego ejecuta la versión en el IDE.",
      investigateQuestions: [
        "¿Qué ocurriría si la condición fuera `nota > 70` en lugar de `nota >= 70`?",
        "¿Cuál es el bloque distractor en el ejercicio de Parsons y por qué es incorrecto?",
      ],
      modifyTask: "Cambia la nota mínima de aprobación a `75` y observa el nuevo resultado sobre la lista de prueba.",
      makeTask: "Asegúrate de que `contar_aprobados(notas)` devuelva cuántos valores son mayores o iguales a `70` y pasa todas las pruebas.",
    },
    parsons: {
      id: "parsons-m0-contar-aprobados",
      title: "Ordena el algoritmo: contar estudiantes aprobados",
      prompt:
        "Arrastra o usa los botones de flecha e indentación para construir `contar_aprobados(notas)` que cuente cuántas notas son mayores o iguales a 70. Deja fuera el distractor.",
      language: "python",
      blocks: [
        {
          id: "p1",
          code: "def contar_aprobados(notas: list[int]) -> int:",
          expectedOrder: 0,
          expectedIndent: 0,
        },
        {
          id: "p2",
          code: "aprobados = 0",
          expectedOrder: 1,
          expectedIndent: 1,
        },
        {
          id: "p3",
          code: "for nota in notas:",
          expectedOrder: 2,
          expectedIndent: 1,
        },
        {
          id: "p4",
          code: "if nota >= 70:",
          expectedOrder: 3,
          expectedIndent: 2,
        },
        {
          id: "p5",
          code: "aprobados += 1",
          expectedOrder: 4,
          expectedIndent: 3,
        },
        {
          id: "p6",
          code: "return aprobados",
          expectedOrder: 5,
          expectedIndent: 1,
        },
        {
          id: "p-dist",
          code: "if nota > 70:  # Distractor: excluye la nota 70 exacta",
          expectedOrder: -1,
          expectedIndent: 2,
          distractor: true,
          hint: "La regla incluye 70 exacto (>= 70), no estrictamente mayor.",
        },
      ],
    },
    exercise: {
      slug: "m0-contar-aprobados",
      title: "Contar notas aprobadas (>= 70)",
      language: "python",
      supportedLanguages: ["python", "java", "csharp"],
      instructions:
        "Implementa `contar_aprobados(notas)` para retornar la cantidad de elementos mayores o iguales a 70.",
      defaultStdin: "",
      starterCode: {
        python: `def contar_aprobados(notas: list[int]) -> int:
    aprobados = 0
    for nota in notas:
        if nota >= 70:
            aprobados += 1
    return aprobados


muestra = [85, 60, 92, 70, 55]
print("Aprobados:", contar_aprobados(muestra))
`,
        java: `import java.util.*;

int contarAprobados(List<Integer> notas) {
    int aprobados = 0;
    for (int nota : notas) {
        if (nota >= 70) aprobados++;
    }
    return aprobados;
}

void main() {
    IO.println("Aprobados: " + contarAprobados(List.of(85, 60, 92, 70, 55)));
}
`,
        csharp: `static int ContarAprobados(int[] notas)
{
    int aprobados = 0;
    foreach (int nota in notas)
        if (nota >= 70) aprobados++;
    return aprobados;
}

Console.WriteLine($"Aprobados: {ContarAprobados([85, 60, 92, 70, 55])}");
`,
      },
      solutionHint: "Inicializa aprobados = 0 antes del bucle, incrementa dentro de if nota >= 70 y retorna aprobados al nivel de la función.",
      testCases: [
        {
          id: "m0-3-pub-1",
          name: "Incluye el límite exacto 70",
          description: "[85, 60, 92, 70, 55] tiene exactamente 3 aprobados.",
          inputStdin: "",
          expectedStdoutContains: "Aprobados: 3",
          pythonAssertion: "assert contar_aprobados([85, 60, 92, 70, 55]) == 3",
          isHidden: false,
        },
        {
          id: "m0-3-hid-1",
          name: "Lista vacía y todos reprobados",
          description: "Debe retornar 0 sin fallar.",
          inputStdin: "",
          pythonAssertion: "assert contar_aprobados([]) == 0 and contar_aprobados([40, 69]) == 0",
          isHidden: true,
        },
      ],
    },
  },

  // ===================== M1 (4 LECCIONES EN PYTHON 3.14) =====================
  {
    slug: "variables-como-etiquetas",
    moduleSlug: "m1-fundamentos-python-3-14",
    sectionSlug: "s1-estado-y-flujo",
    order: 4,
    title: "Variables como etiquetas (rompiendo el mito de la caja)",
    subtitle: "Comprende enlaces de nombres, tipado dinámico con anotaciones y reasignación segura.",
    language: "python",
    durationMin: 15,
    objectives: [
      "Superar la metáfora limitada de 'la caja' entendiendo variables como etiquetas a objetos.",
      "Usar anotaciones de tipo en Python 3.14 (`int`, `float`, `str`, `bool`) para documentar contratos.",
      "Distinguir reasignación de variable frente a mutación de objeto.",
    ],
    glossarySlugs: ["variable", "referencia", "tipo-de-dato", "inmutabilidad"],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: por qué la metáfora de 'la caja' falla",
        body: "En muchos cursos iniciales te dicen que una variable es una caja donde guardas datos. Ese modelo se rompe en cuanto asignas `b = a`: con cajas pensarías que duplicaste el contenido, pero en Python simplemente pusiste una segunda etiqueta al mismo objeto.",
        realWorldExample:
          "Si tienes una carpeta compartida etiquetada como `reporte_marzo` y le pegas una segunda etiqueta `reporte_final`, ambas señalan a la misma carpeta física.",
      },
      formalize: {
        heading: "2. Formalizar: binding, tipos en objetos y anotaciones",
        body: "En Python 3.14, el tipo pertenece al objeto en memoria, no al nombre de la etiqueta. Aun así, escribir anotaciones (`puntos: int = 100`) hace tu código legible para tu equipo y verificable por herramientas estáticas antes de pasar a Java o C#.",
        keyRules: [
          "Usa `snake_case` descriptivo en Python (`precio_unitario`, nunca `x1` o `p`).",
          "Reasignar `total = total + 10` crea un nuevo objeto entero y mueve la etiqueta `total` hacia él.",
          "Nunca conviertas implícitamente texto y número con `+`: convierte explícitamente con `int()` o `float()`.",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: código autodocumentado",
        body: "Nombrar con claridad y distinguir valores inmutables de referencias mutables elimina una de las fuentes más frecuentes de errores lógicos en desarrollo backend.",
        engineeringTakeaway:
          "En Python las variables son etiquetas; los objetos cargan su tipo y su mutabilidad.",
      },
    },
    primm: {
      predictPrompt:
        "Dado `x = 10`, `y = x`, `x = 25`, ¿qué valor tiene `y` al imprimirse?",
      predictOptions: [
        "10, porque reasignar x solo movió la etiqueta x al nuevo objeto 25",
        "25, porque y sigue conectada a x para siempre",
        "None",
        "Error porque x cambió de valor",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "Los enteros son inmutables y `x = 25` simplemente despega la etiqueta `x` del 10 y la pega al 25; `y` sigue pegada al 10.",
      runGoal: "Ejecuta el script y observa cómo cambian las etiquetas y sus tipos.",
      investigateQuestions: [
        "¿Qué devuelve `type(tasa)` frente a `type(nombre)`?",
        "¿Por qué `f'{nombre}: {puntos}'` evita errores de concatenación con `+`?",
      ],
      modifyTask: "Añade una variable `bono: int = 15` y súmala al puntaje antes de formatear el resumen.",
      makeTask: "Completa `formatear_perfil(nombre, nivel, activo)` retornando exactamente `'<nombre> | Nivel <nivel> | <Activo/Inactivo>'`.",
    },
    exercise: {
      slug: "m1-variables-etiquetas",
      title: "Etiquetas, tipos y formato limpio",
      language: "python",
      supportedLanguages: ["python", "java", "csharp"],
      instructions:
        "Implementa `formatear_perfil(nombre, nivel, activo)` retornando `f\"{nombre} | Nivel {nivel} | {estado}\"` donde `estado` es `'Activo'` si `activo` es `True` o `'Inactivo'` en caso contrario.",
      defaultStdin: "",
      starterCode: {
        python: `def formatear_perfil(nombre: str, nivel: int, activo: bool) -> str:
    estado = "Activo" if activo else "Inactivo"
    return f"{nombre} | Nivel {nivel} | {estado}"


x = 10
y = x
x = 25
print("x =", x, "| y =", y)
print(formatear_perfil("Ana", 3, True))
`,
        java: `String formatearPerfil(String nombre, int nivel, boolean activo) {
    String estado = activo ? "Activo" : "Inactivo";
    return nombre + " | Nivel " + nivel + " | " + estado;
}

void main() {
    IO.println(formatearPerfil("Ana", 3, true));
}
`,
        csharp: `static string FormatearPerfil(string nombre, int nivel, bool activo)
{
    string estado = activo ? "Activo" : "Inactivo";
    return $"{nombre} | Nivel {nivel} | {estado}";
}

Console.WriteLine(FormatearPerfil("Ana", 3, true));
`,
      },
      solutionHint: "Usa una expresión condicional para mapear `activo` a 'Activo' o 'Inactivo' y combínalo con un f-string.",
      testCases: [
        {
          id: "m1-1-pub-1",
          name: "Estudiante activo",
          description: "Debe formatear correctamente el estado Activo.",
          inputStdin: "",
          expectedStdoutContains: "Ana | Nivel 3 | Activo",
          pythonAssertion: "assert formatear_perfil('Ana', 3, True) == 'Ana | Nivel 3 | Activo'",
          isHidden: false,
        },
        {
          id: "m1-1-hid-1",
          name: "Estudiante inactivo",
          description: "Cuando activo es False debe imprimir Inactivo.",
          inputStdin: "",
          pythonAssertion: "assert formatear_perfil('Luis', 1, False) == 'Luis | Nivel 1 | Inactivo'",
          isHidden: true,
        },
      ],
    },
  },
  {
    slug: "decisiones-if-elif-else-y-logica-booleana",
    moduleSlug: "m1-fundamentos-python-3-14",
    sectionSlug: "s1-estado-y-flujo",
    order: 5,
    title: "Decisiones con if / elif / else y lógica booleana",
    subtitle: "Diseña reglas de negocio excluyentes, operadores lógicos y guardas en cortocircuito.",
    language: "python",
    durationMin: 18,
    objectives: [
      "Ordenar ramas `if / elif / else` de la condición más restrictiva a la más general.",
      "Combinar expresiones booleanas con `and`, `or`, `not` aprovechando el cortocircuito.",
      "Prevenir condiciones inalcanzables y errores con valores truthy/falsy.",
    ],
    glossarySlugs: ["condicional", "logica-booleana", "cortocircuito"],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: reglas excluyentes en un sistema real",
        body: "Piensa en un sistema de alertas climáticas: si la velocidad del viento supera 120 km/h es alerta roja; si está entre 80 y 119 es naranja; si es menor es verde. El orden importa: si preguntaras primero '¿es mayor a 80?', un huracán de 150 km/h quedaría mal clasificado como naranja.",
        realWorldExample:
          "En una pasarela de becas: primero evalúas el requisito más exigente (promedio >= 90 y proyectos >= 3) y luego los niveles siguientes.",
      },
      formalize: {
        heading: "2. Formalizar: ramas excluyentes y cortocircuito",
        body: "En una cadena `if / elif / else`, Python evalúa de arriba hacia abajo y ejecuta ÚNICAMENTE la primera rama cuya expresión sea verdadera. Además, `and` se detiene en el primer `False` y `or` en el primer `True`, permitiéndote proteger divisiones o accesos antes de que fallen.",
        keyRules: [
          "Ordena umbrales numéricos siempre de mayor a menor (o de menor a mayor consistente) sin huecos.",
          "Nunca escribas `if rol == 'admin' or 'mentor':`; escribe `if rol == 'admin' or rol == 'mentor':` o `if rol in ('admin', 'mentor'):`.",
          "Para reglas con validación temprana, las guardas (`if invalido: return ...`) reducen la anidación.",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: código plano y fácil de auditar",
        body: "Evitar árboles profundos de `if` dentro de `if` hace que tus reglas de negocio sean fáciles de leer, probar y migrar a expresiones `switch` en Java 25 o C# 14.",
        engineeringTakeaway:
          "Cada rama condicional debe corresponder a un caso de prueba explícito en tus valores frontera.",
      },
    },
    primm: {
      predictPrompt:
        "Para `clasificar_riesgo(temperatura, humedad)` donde temperatura es `38` y humedad es `85`, ¿qué rama se ejecuta primero?",
      predictOptions: [
        "Critico (porque temperatura >= 35 and humedad >= 80)",
        "Alto (porque temperatura >= 35)",
        "Moderado",
        "Normal",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "La rama más específica (`temperatura >= 35 and humedad >= 80`) está primero, capturando la combinación crítica antes que la regla general.",
      runGoal: "Ejecuta el clasificador y prueba diferentes combinaciones de temperatura y humedad.",
      investigateQuestions: [
        "¿Qué pasaría si moviéramos la condición `temperatura >= 35` por encima de la condición combinada?",
        "¿Qué devuelve el clasificador justo en el valor frontera `35` y `80`?",
      ],
      modifyTask: "Añade una validación inicial para devolver `'Invalido'` si `humedad < 0 or humedad > 100`.",
      makeTask: "Asegúrate de que `clasificar_riesgo(temperatura, humedad)` cumpla las cuatro categorías y valide humedades fuera de `[0, 100]`.",
    },
    exercise: {
      slug: "m1-decisiones-booleanas",
      title: "Clasificador de alertas con guardas booleanas",
      language: "python",
      supportedLanguages: ["python", "java", "csharp"],
      instructions:
        "Completa `clasificar_riesgo(temperatura, humedad)`: retorna `'Invalido'` si humedad < 0 o > 100; `'Critico'` si temperatura >= 35 y humedad >= 80; `'Alto'` si temperatura >= 35; `'Moderado'` si temperatura >= 28; de lo contrario `'Normal'`.",
      defaultStdin: "",
      starterCode: {
        python: `def clasificar_riesgo(temperatura: float, humedad: float) -> str:
    if humedad < 0 or humedad > 100:
        return "Invalido"
    if temperatura >= 35 and humedad >= 80:
        return "Critico"
    if temperatura >= 35:
        return "Alto"
    if temperatura >= 28:
        return "Moderado"
    return "Normal"


print(clasificar_riesgo(38, 85))
print(clasificar_riesgo(36, 40))
print(clasificar_riesgo(24, 50))
`,
        java: `String clasificarRiesgo(double temperatura, double humedad) {
    if (humedad < 0 || humedad > 100) return "Invalido";
    if (temperatura >= 35 && humedad >= 80) return "Critico";
    if (temperatura >= 35) return "Alto";
    if (temperatura >= 28) return "Moderado";
    return "Normal";
}

void main() {
    IO.println(clasificarRiesgo(38, 85));
}
`,
        csharp: `static string ClasificarRiesgo(double temperatura, double humedad) =>
    (temperatura, humedad) switch
    {
        (_, < 0 or > 100) => "Invalido",
        (>= 35, >= 80)    => "Critico",
        (>= 35, _)        => "Alto",
        (>= 28, _)        => "Moderado",
        _                 => "Normal"
    };

Console.WriteLine(ClasificarRiesgo(38, 85));
`,
      },
      solutionHint: "Valida primero el rango de humedad [0, 100], luego evalúa la condición combinada más restrictiva antes de las individuales.",
      testCases: [
        {
          id: "m1-2-pub-1",
          name: "Alerta crítica en frontera",
          description: "35 grados y 80% humedad deben retornar Critico.",
          inputStdin: "",
          expectedStdoutContains: "Critico",
          pythonAssertion: "assert clasificar_riesgo(35, 80) == 'Critico'",
          isHidden: false,
        },
        {
          id: "m1-2-pub-2",
          name: "Riesgo alto sin humedad extrema",
          description: "36 grados y 40% humedad retornan Alto.",
          inputStdin: "",
          pythonAssertion: "assert clasificar_riesgo(36, 40) == 'Alto'",
          isHidden: false,
        },
        {
          id: "m1-2-hid-1",
          name: "Humedad fuera de rango",
          description: "Humedad negativa o superior a 100 retorna Invalido.",
          inputStdin: "",
          pythonAssertion: "assert clasificar_riesgo(30, -5) == 'Invalido' and clasificar_riesgo(40, 120) == 'Invalido'",
          isHidden: true,
        },
      ],
    },
  },
  {
    slug: "bucles-for-vs-while-subgoal-labeling",
    moduleSlug: "m1-fundamentos-python-3-14",
    sectionSlug: "s1-estado-y-flujo",
    order: 6,
    title: "Bucles for vs. while con Subgoal Labeling",
    subtitle: "Elige el bucle correcto según el patrón de parada y estructura acumuladores sin bucles infinitos.",
    language: "python",
    durationMin: 20,
    objectives: [
      "Decidir cuándo usar `for` (recorrido definido) frente a `while` (condición dinámica de parada).",
      "Aplicar Subgoal Labeling para estructurar patrones de acumulación, filtrado y búsqueda.",
      "Garantizar la terminación de todo bucle `while` identificando su variable de progreso.",
    ],
    glossarySlugs: ["bucle-for", "bucle-while", "subgoal-labeling"],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: ¿cuántas vueltas darás?",
        body: "Si vas a repartir sobres a las 12 casas de tu cuadra, sabes exactamente cuántos elementos recorrerás: eso es un `for`. Si estás ahorrando monedas cada semana hasta juntar el precio de una bicicleta sin saber cuántas semanas tomará, eso es un `while`.",
        realWorldExample:
          "Sumar las ventas diarias de una semana (7 datos conocidos) usa `for`; reintentar conectar a un servidor mientras falle y queden intentos usa `while`.",
      },
      formalize: {
        heading: "2. Formalizar: anatomía de Subgoal Labeling en bucles",
        body: "Casi todo bucle útil sigue tres submetas claras: (1) inicializar estado antes del bucle, (2) actualizar/filtrar en cada iteración y (3) consolidar o retornar el resultado al finalizar. En `while`, añade una cuarta obligación: asegurarte de que la condición avance hacia `False` en cada iteración.",
        keyRules: [
          "Prefiere `for elemento in coleccion:` sobre índices manuales salvo que realmente necesites la posición (`enumerate`).",
          "En `while`, verifica siempre qué línea modifica la variable de la condición para evitar un bucle infinito.",
          "Etiqueta tus bloques mentalmente por propósito (Inicializar → Iterar → Filtrar/Acumular → Retornar).",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: patrones transferibles a Java y C#",
        body: "Dominar el patrón acumulador y la guarda de terminación te prepara directamente para `for-each` en Java, `foreach` en C# y posteriormente consultas declarativas como `Stream` y `LINQ`.",
        engineeringTakeaway:
          "Un buen bucle expresa con claridad qué se repite, qué cambia en cada vuelta y por qué termina.",
      },
    },
    subgoals: [
      { step: "Submeta 1 · Inicializar", explanation: "Define `total = 0` o `meses = 0` antes de empezar el ciclo." },
      { step: "Submeta 2 · Iterar con condición", explanation: "Recorre la colección con `for` o evalúa `saldo < meta` con `while`." },
      { step: "Submeta 3 · Actualizar estado", explanation: "Incrementa el acumulador y asegura el progreso hacia la salida." },
      { step: "Submeta 4 · Devolver resultado", explanation: "Retorna fuera del bucle una vez procesados todos los pasos." },
    ],
    primm: {
      predictPrompt:
        "Si ahorras `50` cada mes empezando con `saldo = 0` hasta alcanzar `meta = 120`, ¿cuántos meses devolverá el bucle `while saldo < meta`?",
      predictOptions: [
        "3 meses (50 -> 100 -> 150)",
        "2 meses (50 -> 100)",
        "4 meses",
        "Bucle infinito",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "En el mes 2 llevas 100 (< 120), así que el bucle ejecuta una tercera vuelta llegando a 150, momento en que `150 < 120` es `False` y termina.",
      runGoal: "Ejecuta el programa y traza el valor de `saldo` y `meses` en cada iteración.",
      investigateQuestions: [
        "¿Qué ocurriría si alguien llamara a `meses_para_meta(120, 0)` sin proteger `aporte <= 0`?",
        "¿Cuándo resulta más limpio `for` que `while` en el cálculo de `suma_pares`?",
      ],
      modifyTask: "Protege `meses_para_meta` para devolver `-1` si `aporte <= 0` y evitar bucles infinitos.",
      makeTask: "Asegúrate de que tanto `suma_pares(numeros)` como `meses_para_meta(meta, aporte)` superen todos los casos de prueba.",
    },
    exercise: {
      slug: "m1-bucles-subgoal",
      title: "Acumulador con for y meta segura con while",
      language: "python",
      supportedLanguages: ["python", "java", "csharp"],
      instructions:
        "Completa `suma_pares(numeros)` (suma solo los enteros pares) y `meses_para_meta(meta, aporte)` (devuelve cuántos meses toma alcanzar `meta`, o `-1` si `aporte <= 0` y `meta > 0`).",
      defaultStdin: "",
      starterCode: {
        python: `def suma_pares(numeros: list[int]) -> int:
    # 1. Inicializar acumulador
    total = 0
    # 2. Recorrer y filtrar
    for n in numeros:
        if n % 2 == 0:
            total += n
    # 3. Retornar consolidado
    return total


def meses_para_meta(meta: float, aporte: float) -> int:
    if meta <= 0:
        return 0
    if aporte <= 0:
        return -1
    saldo = 0.0
    meses = 0
    while saldo < meta:
        saldo += aporte
        meses += 1
    return meses


print("Suma pares:", suma_pares([1, 2, 3, 4, 6]))
print("Meses meta 120:", meses_para_meta(120, 50))
`,
        java: `import java.util.*;

int sumaPares(List<Integer> numeros) {
    int total = 0;
    for (int n : numeros) {
        if (n % 2 == 0) total += n;
    }
    return total;
}

void main() {
    IO.println("Suma pares: " + sumaPares(List.of(1, 2, 3, 4, 6)));
}
`,
        csharp: `static int SumaPares(int[] numeros)
{
    int total = 0;
    foreach (int n in numeros)
        if (n % 2 == 0) total += n;
    return total;
}

Console.WriteLine($"Suma pares: {SumaPares([1, 2, 3, 4, 6])}");
`,
      },
      solutionHint: "En suma_pares filtra con n % 2 == 0; en meses_para_meta protege aporte <= 0 devolviendo -1 antes del while.",
      testCases: [
        {
          id: "m1-3-pub-1",
          name: "Suma solo enteros pares",
          description: "[1, 2, 3, 4, 6] debe sumar 12.",
          inputStdin: "",
          expectedStdoutContains: "Suma pares: 12",
          pythonAssertion: "assert suma_pares([1, 2, 3, 4, 6]) == 12",
          isHidden: false,
        },
        {
          id: "m1-3-pub-2",
          name: "Cálculo de meses con while",
          description: "Meta 120 con aporte 50 requiere 3 meses.",
          inputStdin: "",
          expectedStdoutContains: "Meses meta 120: 3",
          pythonAssertion: "assert meses_para_meta(120, 50) == 3",
          isHidden: false,
        },
        {
          id: "m1-3-hid-1",
          name: "Protección contra bucle infinito",
          description: "Aporte 0 o negativo debe devolver -1 sin colgarse.",
          inputStdin: "",
          pythonAssertion: "assert meses_para_meta(100, 0) == -1 and meses_para_meta(0, 50) == 0",
          isHidden: true,
        },
      ],
    },
  },
  {
    slug: "funciones-return-vs-print-y-alcance",
    moduleSlug: "m1-fundamentos-python-3-14",
    sectionSlug: "s1-estado-y-flujo",
    order: 7,
    title: "Funciones: return vs. print, parámetros y alcance",
    subtitle: "Construye funciones puras y componibles separando cálculo de impresión en consola.",
    language: "python",
    durationMin: 20,
    objectives: [
      "Diferenciar con precisión `return` (devolver valor al código) de `print` (mostrar texto al usuario).",
      "Predecir el alcance local vs. global de variables al abrir y cerrar marcos de pila.",
      "Componer pequeñas funciones reutilizables con parámetros claros.",
    ],
    glossarySlugs: ["funcion", "return-vs-print", "alcance-scope", "pila-y-monton"],
    semanticWave: {
      unpack: {
        heading: "1. Desempaquetar: la diferencia entre anunciar y entregar",
        body: "Si un cajero solo dice en voz alta 'su cambio son 5 dólares' (`print`) pero nunca te entrega el billete en la mano (`return`), no podrás usar esos 5 dólares para comprar un café después. En programación, las funciones sin `return` entregan `None`.",
        realWorldExample:
          "Si `calcular_iva(100)` solo imprime `15` en lugar de retornar `15`, intentar hacer `total = 100 + calcular_iva(100)` fallará con `TypeError` al intentar sumar `100 + None`.",
      },
      formalize: {
        heading: "2. Formalizar: parámetros, retorno y alcance léxico",
        body: "Cada llamada a una función crea un marco local independiente en la pila. Sus parámetros y variables locales nacen al entrar y se liberan al salir. Evita modificar variables globales desde dentro de funciones: recibe todo por parámetros y comunica el resultado con `return`.",
        keyRules: [
          "Separa funciones de cálculo (solo `return`, cero `print`) de la capa de presentación (impresión en pantalla).",
          "Si una función no ejecuta `return`, Python retorna implícitamente `None`.",
          "Los parámetros locales no sobrescriben variables externas con el mismo nombre.",
        ],
      },
      repack: {
        heading: "3. Re-empaquetar: funciones listas para pruebas automáticas",
        body: "Una función pura que depende únicamente de sus argumentos y devuelve un valor con `return` puede probarse miles de veces por segundo con `pytest`, `JUnit` o `xUnit`.",
        engineeringTakeaway:
          "Calcula con `return`; muestra con `print` únicamente en los bordes del programa.",
      },
    },
    primm: {
      predictPrompt:
        "Si defines `def triple(n): print(n * 3)` (sin `return`) y ejecutas `resultado = triple(4)`, ¿qué guarda `resultado`?",
      predictOptions: [
        "None, porque print imprime en pantalla pero no retorna valor",
        "12",
        "'12'",
        "Lanza NameError",
      ],
      predictCorrectIndex: 0,
      predictExplanation:
        "`print` escribe en salida estándar y retorna `None`. Sin una sentencia `return`, la función entrega `None`.",
      runGoal: "Ejecuta el código y comprueba cómo se componen `celsius_a_fahrenheit` y `resumen_clima`.",
      investigateQuestions: [
        "¿Qué ocurre si intentas leer una variable local `factor` fuera de `celsius_a_fahrenheit`?",
        "¿Por qué podemos pasar directamente el resultado de `celsius_a_fahrenheit(c)` a otra función?",
      ],
      modifyTask: "Añade un parámetro opcional `unidad: str = 'F'` a `resumen_clima`.",
      makeTask: "Verifica que `celsius_a_fahrenheit(c)` retorne el valor numérico redondeado a 1 decimal y pase las pruebas.",
    },
    exercise: {
      slug: "m1-funciones-return",
      title: "Composición de funciones puras con return",
      language: "python",
      supportedLanguages: ["python", "java", "csharp"],
      instructions:
        "Implementa `celsius_a_fahrenheit(c)` retornando `round((c * 9 / 5) + 32, 1)` y `es_fiebre(c)` retornando `True` si `c >= 38.0`.",
      defaultStdin: "",
      starterCode: {
        python: `def celsius_a_fahrenheit(c: float) -> float:
    return round((c * 9 / 5) + 32, 1)


def es_fiebre(c: float) -> bool:
    return c >= 38.0


temp_c = 37.5
temp_f = celsius_a_fahrenheit(temp_c)
print(f"{temp_c}°C equivale a {temp_f}°F | Fiebre: {es_fiebre(temp_c)}")
`,
        java: `double celsiusAFahrenheit(double c) {
    return Math.round(((c * 9.0 / 5.0) + 32.0) * 10.0) / 10.0;
}

void main() {
    IO.println("37.5°C = " + celsiusAFahrenheit(37.5) + "°F");
}
`,
        csharp: `static double CelsiusAFahrenheit(double c) =>
    Math.Round((c * 9.0 / 5.0) + 32.0, 1);

Console.WriteLine($"37.5°C = {CelsiusAFahrenheit(37.5)}°F");
`,
      },
      solutionHint: "Retorna directamente el resultado numérico con `return` sin imprimir dentro de las funciones de cálculo.",
      testCases: [
        {
          id: "m1-4-pub-1",
          name: "Conversión de 0°C y 100°C",
          description: "0°C -> 32.0°F y 100°C -> 212.0°F.",
          inputStdin: "",
          expectedStdoutContains: "99.5°F",
          pythonAssertion: "assert celsius_a_fahrenheit(0) == 32.0 and celsius_a_fahrenheit(100) == 212.0",
          isHidden: false,
        },
        {
          id: "m1-4-hid-1",
          name: "Detección de fiebre en umbral 38.0",
          description: "38.0 es fiebre (True), 37.9 no (False).",
          inputStdin: "",
          pythonAssertion: "assert es_fiebre(38.0) is True and es_fiebre(37.9) is False",
          isHidden: true,
        },
      ],
    },
  },
];
