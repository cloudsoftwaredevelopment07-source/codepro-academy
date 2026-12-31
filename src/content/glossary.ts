import type { GlossaryTerm } from "@/content/schemas";

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    slug: "algoritmo",
    term: "Algoritmo",
    category: "Fundamentos",
    moduleCode: "M0",
    shortDefinition:
      "Secuencia finita, ordenada y sin ambigüedades de pasos que transforma entradas válidas en una salida determinista.",
    analogy:
      "Como una receta de cocina escrita para un robot literal: no puede decir 'agrega sal al gusto', debe indicar exactamente 'añade 4 gramos de sal y revuelve 30 segundos'.",
    analogyLimit:
      "Una receta admite improvisación humana; un algoritmo de software debe contemplar explícitamente casos límite (entradas vacías, ceros o valores negativos) o fallará.",
    technicalDefinition:
      "Procedimiento computacional efectivo caracterizado por finitud, precisión, entradas, salidas y complejidad temporal/espacial medible.",
    examples: {
      python: "def suma_hasta(n: int) -> int:\n    return n * (n + 1) // 2",
      java: "int sumaHasta(int n) {\n    return n * (n + 1) / 2;\n}",
      csharp: "static int SumaHasta(int n) => n * (n + 1) / 2;",
    },
    commonMistake:
      "Confundir un algoritmo con un lenguaje concreto: el mismo algoritmo puede escribirse en Python, Java o C# cambiando solo la sintaxis.",
  },
  {
    slug: "descomposicion",
    term: "Descomposición",
    category: "Fundamentos",
    moduleCode: "M0",
    shortDefinition:
      "Estrategia de ingeniería que divide un problema grande en subproblemas pequeños, independientes y fáciles de probar.",
    analogy:
      "Construir una casa separando planos eléctricos, plomería y estructura en lugar de levantar todo improvisando en un solo día.",
    analogyLimit:
      "En software, dividir en demasiadas piezas diminutas con fuerte acoplamiento empeora la lectura; cada módulo debe tener una responsabilidad cohesiva.",
    technicalDefinition:
      "Principio de modularidad que separa preocupaciones (separation of concerns) en funciones, clases o servicios con contratos claros.",
    examples: {
      python: "def calcular_total(subtotal: float, tasa: float) -> float:\n    return subtotal + calcular_iva(subtotal, tasa)",
      java: "double calcularTotal(double subtotal, double tasa) {\n    return subtotal + calcularIva(subtotal, tasa);\n}",
      csharp: "static double CalcularTotal(double subtotal, double tasa) =>\n    subtotal + CalcularIva(subtotal, tasa);",
    },
    commonMistake:
      "Escribir funciones monolíticas de 200 líneas que leen entrada, calculan lógica de negocio e imprimen resultados todo mezclado.",
  },
  {
    slug: "maquina-nocional",
    term: "Máquina Nocional",
    category: "Memoria y Tipos",
    moduleCode: "M0",
    shortDefinition:
      "Modelo mental simplificado pero fiel de cómo un lenguaje ejecuta instrucciones y organiza variables en memoria.",
    analogy:
      "Un mapa del metro: omite curvas exactas de los túneles, pero te permite predecir con 100% de exactitud qué estación sigue y dónde hacer trasbordo.",
    analogyLimit:
      "Oculta optimizaciones reales del hardware como cachés L1/L2 o reordenamiento de instrucciones por el compilador JIT.",
    technicalDefinition:
      "Abstracción pedagógica de la semántica operacional de un lenguaje (marcos de pila, objetos en montón, tablas de símbolos y flujo de control).",
    examples: {
      python: "x = [1, 2]\ny = x        # ambas etiquetas apuntan al mismo objeto en el montón",
      java: "int a = 5;   // valor en pila\nvar lista = new ArrayList<Integer>(); // referencia en pila -> objeto en montón",
      csharp: "int a = 5;   // struct (valor)\nvar lista = new List<int>(); // clase (referencia en montón)",
    },
    commonMistake:
      "Adivinar qué hará el código probando cambios al azar en vez de trazar línea por línea el estado en la máquina nocional.",
  },
  {
    slug: "pila-y-monton",
    term: "Pila (Stack) vs. Montón (Heap)",
    category: "Memoria y Tipos",
    moduleCode: "M0",
    shortDefinition:
      "Dos regiones de memoria: la pila gestiona llamadas activas y variables locales de forma LIFO; el montón almacena objetos dinámicos de vida flexible.",
    analogy:
      "La pila es una torre de bandejas de cafetería (la última que colocas es la primera que retiras); el montón es una bodega con casilleros asignados por dirección.",
    analogyLimit:
      "Los motores modernos (JVM HotSpot y .NET RyuJIT) aplican análisis de escape y pueden evitar asignar objetos efímeros en el montón si nunca salen de una función.",
    technicalDefinition:
      "La pila almacena stack frames con asignación O(1) al entrar/salir de funciones; el montón alberga objetos gestionados por conteo de referencias o recolector de basura (GC).",
    examples: {
      python: "def f():\n    local = 42          # marco en pila apunta a int(42) en montón\n    return local",
      java: "void main() {\n    int n = 10;         // primitivo en marco de pila\n    var s = new StringBuilder(\"hola\"); // instancia en montón\n}",
      csharp: "int n = 10;             // tipo valor en pila\nvar sb = new System.Text.StringBuilder(\"hola\"); // objeto en montón",
    },
    commonMistake:
      "Creer que un objeto desaparece inmediatamente al copiar su referencia a otra variable, o provocar StackOverflowError con recursión sin caso base.",
  },
  {
    slug: "variable",
    term: "Variable",
    category: "Memoria y Tipos",
    moduleCode: "M1",
    shortDefinition:
      "Nombre simbólico vinculado a un valor o a una referencia de objeto en memoria dentro de un ámbito específico.",
    analogy:
      "En Python es una etiqueta adhesiva atada con un cordón a un objeto; puedes despegar la etiqueta y pegarla a otro objeto sin destruir el anterior.",
    analogyLimit:
      "La metáfora de 'caja' funciona parcialmente para tipos primitivos en Java/C# (donde la casilla guarda bits directos), pero induce a errores graves con listas, diccionarios y objetos compartidos.",
    technicalDefinition:
      "Identificador en una tabla de símbolos que asocia un nombre a una dirección o ranura de memoria con tipo estático (Java/C#) o dinámico (Python).",
    examples: {
      python: "precio = 19.99\nprecio = 24.50  # reasignación de etiqueta",
      java: "double precio = 19.99;\nprecio = 24.50;",
      csharp: "double precio = 19.99;\nprecio = 24.50;",
    },
    commonMistake:
      "Pensar que `b = a` en Python duplica una lista; en realidad crea una segunda etiqueta apuntando a la misma lista.",
  },
  {
    slug: "referencia",
    term: "Referencia (Aliasing)",
    category: "Memoria y Tipos",
    moduleCode: "M1",
    shortDefinition:
      "Dirección lógica que permite acceder a un objeto en memoria; cuando dos variables apuntan al mismo objeto existe aliasing.",
    analogy:
      "Compartir el enlace de un mismo documento en la nube: si tu compañero edita el título desde su enlace, tú verás el cambio instantáneamente en el tuyo.",
    analogyLimit:
      "Si el objeto es inmutable (como `str` o `int` en Python, o `String` en Java y C#), compartir referencia es seguro porque nadie puede alterar el contenido interno.",
    technicalDefinition:
      "Puntero gestionado por el runtime que identifica una instancia en el montón sin exponer aritmética insegura de direcciones físicas.",
    examples: {
      python: "a = [10, 20]\nb = a\nb.append(30)  # a ahora es [10, 20, 30]",
      java: "var a = new ArrayList<>(List.of(10, 20));\nvar b = a;\nb.add(30); // a también contiene 30",
      csharp: "var a = new List<int> { 10, 20 };\nvar b = a;\nb.Add(30); // a también contiene 30",
    },
    commonMistake:
      "Modificar una lista recibida como parámetro creyendo que era una copia privada y corromper los datos del llamador.",
  },
  {
    slug: "tipo-de-dato",
    term: "Tipo de dato",
    category: "Memoria y Tipos",
    moduleCode: "M1",
    shortDefinition:
      "Clasificación que define qué valores puede representar un dato y qué operaciones son válidas sobre él.",
    analogy:
      "Como el tipo de enchufe de un electrodoméstico: impide que conectes accidentalmente un cable de agua en un tomacorriente eléctrico.",
    analogyLimit:
      "Algunos lenguajes realizan conversiones implícitas (por ejemplo `int` a `double` en sumas), por lo que el tipo resultante no siempre coincide con uno de los operandos.",
    technicalDefinition:
      "Conjunto de valores y operaciones permitidas; se verifica en tiempo de ejecución en tipado dinámico (Python) o en compilación en tipado estático (Java 25, C# 14).",
    examples: {
      python: "edad: int = 22\nactivo: bool = True",
      java: "int edad = 22;\nboolean activo = true;",
      csharp: "int edad = 22;\nbool activo = true;",
    },
    commonMistake:
      "Concatenar texto `'10'` con número `5` esperando `15`; en Python lanza `TypeError`, mientras en Java/C# convierte `5` a `'5'` y produce `'105'`.",
  },
  {
    slug: "inmutabilidad",
    term: "Inmutabilidad",
    category: "Memoria y Tipos",
    moduleCode: "M1",
    shortDefinition:
      "Propiedad de un objeto cuyo estado interno no puede modificarse después de haber sido creado.",
    analogy:
      "Un recibo impreso en papel sellado: si hay un error, emites un recibo nuevo en vez de borrar el antiguo con corrector.",
    analogyLimit:
      "Que una referencia sea `final` (Java) o `readonly` (C#) impide reasignar la variable, pero NO hace inmutable al objeto interno si es una lista mutable.",
    technicalDefinition:
      "Invariante estructural que elimina efectos secundarios por aliasing y simplifica la concurrencia (`str`/`tuple` en Python, `record` en Java 25 y C# 14).",
    examples: {
      python: "texto = 'hola'\nnuevo = texto.upper()  # texto sigue siendo 'hola'",
      java: "record Punto(int x, int y) {}\nvar p = new Punto(3, 4);",
      csharp: "public record Punto(int X, int Y);\nvar p = new Punto(3, 4);",
    },
    commonMistake:
      "Llamar a `texto.upper()` en Python sin guardar el valor retornado y preguntarse por qué `texto` no cambió.",
  },
  {
    slug: "expresion-vs-sentencia",
    term: "Expresión vs. Sentencia",
    category: "Fundamentos",
    moduleCode: "M1",
    shortDefinition:
      "Una expresión se evalúa para producir un valor; una sentencia ejecuta una acción o controla el flujo del programa.",
    analogy:
      "Una expresión es como preguntar '¿cuánto es 3 + 4?' (tiene una respuesta: 7); una sentencia es dar una orden como 'apaga la luz'.",
    analogyLimit:
      "En Java 25 y C# 14, estructuras modernas como `switch` pueden usarse tanto como sentencia imperativa como expresión que devuelve un valor.",
    technicalDefinition:
      "Las expresiones poseen tipo y valor resultante (`a + b`, llamadas con retorno); las sentencias alteran el estado o el contador de programa (`if`, `for`, `return`).",
    examples: {
      python: "descuento = 0.2 if total > 100 else 0.0  # expresión condicional",
      java: "double descuento = total > 100 ? 0.2 : 0.0;",
      csharp: "double descuento = total > 100 ? 0.2 : 0.0;",
    },
    commonMistake:
      "Intentar usar `=` (asignación) dentro de una condición en Java/C# o esperar que `print()` devuelva el texto impreso en vez de `None`.",
  },
  {
    slug: "logica-booleana",
    term: "Lógica Booleana",
    category: "Control de Flujo",
    moduleCode: "M1",
    shortDefinition:
      "Álgebra basada en dos valores de verdad (`True`/`False`) combinados mediante operadores `AND`, `OR` y `NOT`.",
    analogy:
      "Dos interruptores en serie (AND: ambos deben estar encendidos) frente a dos interruptores en paralelo (OR: basta con que uno esté encendido).",
    analogyLimit:
      "En programación existe evaluación en cortocircuito: si la primera parte de un `AND` es falsa, la segunda ni siquiera se evalúa.",
    technicalDefinition:
      "Sistema lógico bivaluado que gobierna bifurcaciones y guardas con evaluación short-circuit (`and`/`or`/`not` en Python; `&&`/`||`/`!` en Java y C#).",
    examples: {
      python: "puede_entrar = edad >= 18 and tiene_ticket",
      java: "boolean puedeEntrar = edad >= 18 && tieneTicket;",
      csharp: "bool puedeEntrar = edad >= 18 && tieneTicket;",
    },
    commonMistake:
      "Escribir `if opcion == 'a' or 'b':` en Python; `'b'` es siempre verdadero (`truthy`), así que la condición se cumple siempre.",
  },
  {
    slug: "cortocircuito",
    term: "Evaluación en cortocircuito",
    category: "Control de Flujo",
    moduleCode: "M1",
    shortDefinition:
      "Mecanismo donde `AND` y `OR` detienen la evaluación en cuanto el resultado final ya está determinado por el operando izquierdo.",
    analogy:
      "Si para abordar un avión necesitas pasaporte Y boleto, y llegas sin pasaporte, el agente no pierde tiempo revisando el boleto.",
    analogyLimit:
      "Si el operando derecho tenía un efecto secundario (como incrementar un contador o llamar un API), ese efecto nunca ocurrirá cuando hay cortocircuito.",
    technicalDefinition:
      "Semántica de evaluación perezosa en operadores lógicos binarios que protege contra `ZeroDivisionError` o `NullPointerException`/`NullReferenceException`.",
    examples: {
      python: "if divisor != 0 and total / divisor > 2:\n    print('Seguro')",
      java: "if (texto != null && texto.length() > 3) {\n    IO.println(\"Seguro\");\n}",
      csharp: "if (texto is not null && texto.Length > 3)\n    Console.WriteLine(\"Seguro\");",
    },
    commonMistake:
      "Invertir el orden y poner `texto.length() > 3 && texto != null`, provocando fallo por referencia nula antes de la comprobación.",
  },
  {
    slug: "condicional",
    term: "Estructura Condicional",
    category: "Control de Flujo",
    moduleCode: "M1",
    shortDefinition:
      "Bifurcación que ejecuta un bloque de código solo cuando se satisface una expresión booleana.",
    analogy:
      "Un desvío ferroviario: el tren sigue únicamente una de las vías según la posición de la palanca.",
    analogyLimit:
      "Una cadena de varios `if` independientes NO es equivalente a `if / elif / else`; en la primera pueden ejecutarse múltiples ramas.",
    technicalDefinition:
      "Sentencia de selección excluyente o múltiple que altera el flujo secuencial evaluando guardas en orden descendente.",
    examples: {
      python: "if nota >= 90:\n    nivel = 'A'\nelif nota >= 70:\n    nivel = 'B'\nelse:\n    nivel = 'C'",
      java: "String nivel = nota >= 90 ? \"A\" : nota >= 70 ? \"B\" : \"C\";",
      csharp: "string nivel = nota switch { >= 90 => \"A\", >= 70 => \"B\", _ => \"C\" };",
    },
    commonMistake:
      "Colocar primero una condición amplia (`nota >= 60`) antes de una más específica (`nota >= 90`), dejando la rama específica inalcanzable.",
  },
  {
    slug: "bucle-for",
    term: "Bucle for (Iteración definida)",
    category: "Control de Flujo",
    moduleCode: "M1",
    shortDefinition:
      "Estructura repetitiva ideal para recorrer cada elemento de una secuencia o un rango conocido de pasos.",
    analogy:
      "Pasar lista en un salón leyendo cada nombre del cuaderno de arriba hacia abajo sin saltarse ninguno.",
    analogyLimit:
      "Modificar (eliminar/insertar) elementos de la misma lista que estás recorriendo con un `for` puede saltar elementos o lanzar `ConcurrentModificationException`.",
    technicalDefinition:
      "Construcción iterativa sobre iterables/iteradores (`for x in seq` en Python, enhanced `for` en Java, `foreach` en C#) o por índice controlado.",
    examples: {
      python: "for nombre in ['Ana', 'Luis']:\n    print(nombre)",
      java: "for (var nombre : List.of(\"Ana\", \"Luis\")) {\n    IO.println(nombre);\n}",
      csharp: "foreach (var nombre in new[] { \"Ana\", \"Luis\" })\n    Console.WriteLine(nombre);",
    },
    commonMistake:
      "Asumir que `range(1, 5)` en Python incluye el `5`; el límite superior es exclusivo y genera `1, 2, 3, 4`.",
  },
  {
    slug: "bucle-while",
    term: "Bucle while (Iteración condicional)",
    category: "Control de Flujo",
    moduleCode: "M1",
    shortDefinition:
      "Repite un bloque mientras una condición permanezca verdadera cuando no conoces de antemano cuántas vueltas harán falta.",
    analogy:
      "Seguir amasando pan mientras la masa siga pegajosa, revisando su textura al final de cada minuto.",
    analogyLimit:
      "Si nunca actualizas las variables que participan en la condición, el programa queda atrapado en un bucle infinito.",
    technicalDefinition:
      "Bucle con precondición evaluada antes de cada iteración; requiere una variante de terminación que garantice convergencia hacia condición falsa.",
    examples: {
      python: "intentos = 3\nwhile intentos > 0:\n    intentos -= 1",
      java: "int intentos = 3;\nwhile (intentos > 0) {\n    intentos--;\n}",
      csharp: "int intentos = 3;\nwhile (intentos > 0) { intentos--; }",
    },
    commonMistake:
      "Olvidar decrementar o avanzar la variable de control dentro del cuerpo del `while`, agotando el tiempo límite del runtime.",
  },
  {
    slug: "subgoal-labeling",
    term: "Subgoal Labeling",
    category: "Fundamentos",
    moduleCode: "M1",
    shortDefinition:
      "Técnica pedagógica que agrupa líneas de código por su propósito funcional (inicializar, acumular, filtrar, devolver) en vez de memorizar sintaxis suelta.",
    analogy:
      "Aprender a conducir agrupando pasos en submetas ('ajustar espejos', 'cambiar carril', 'frenar suave') en lugar de recitar 40 movimientos aislados de pies y manos.",
    analogyLimit:
      "Los comentarios de submeta guían el aprendizaje; en producción conviene convertir cada submeta compleja en una función con nombre claro.",
    technicalDefinition:
      "Estrategia cognitiva probada en enseñanza de programación que reduce la carga intrínseca al etiquetar bloques algorítmicos reutilizables.",
    examples: {
      python: "# 1. Inicializar acumulador\ntotal = 0\n# 2. Recorrer y acumular\nfor n in notas:\n    total += n",
      java: "// 1. Inicializar acumulador\nint total = 0;\n// 2. Recorrer y acumular\nfor (int n : notas) total += n;",
      csharp: "// 1. Inicializar acumulador\nint total = 0;\n// 2. Recorrer y acumular\nforeach (int n in notas) total += n;",
    },
    commonMistake:
      "Escribir comentarios que traducen literalmente la sintaxis (`# sumar 1 a i`) en vez de explicar la intención del bloque.",
  },
  {
    slug: "funcion",
    term: "Función / Método",
    category: "Funciones y Estructuras",
    moduleCode: "M1",
    shortDefinition:
      "Bloque reutilizable con nombre propio que recibe parámetros, procesa lógica encapsulada y puede devolver un resultado.",
    analogy:
      "Una licuadora: introduces ingredientes (parámetros), presionas el botón (invocación) y obtienes un batido (valor de retorno) sin desarmar el motor cada vez.",
    analogyLimit:
      "A diferencia de una licuadora física, una función pura no modifica los ingredientes originales fuera de su ámbito si trabaja con datos inmutables.",
    technicalDefinition:
      "Subrutina parametrizada que crea un nuevo marco en la pila de llamadas al invocarse y entrega un valor mediante `return`.",
    examples: {
      python: "def doble(x: int) -> int:\n    return x * 2",
      java: "int doble(int x) {\n    return x * 2;\n}",
      csharp: "static int Doble(int x) => x * 2;",
    },
    commonMistake:
      "Definir una función sin invocarla nunca, o mezclar efectos en pantalla (`print`) con lógica de cálculo.",
  },
  {
    slug: "return-vs-print",
    term: "return vs. print",
    category: "Funciones y Estructuras",
    moduleCode: "M1",
    shortDefinition:
      "`print` muestra texto al humano en consola; `return` entrega un valor al programa para que otras partes lo usen y termina la función.",
    analogy:
      "`print` es gritar el resultado por un altavoz; `return` es entregar un cheque firmado al siguiente departamento para que pueda depositarlo.",
    analogyLimit:
      "En consolas interactivas (REPL) se imprime automáticamente el valor retornado, lo que a veces hace creer erróneamente a principiantes que ambos hacen lo mismo.",
    technicalDefinition:
      "`return` finaliza el stack frame actual transfiriendo un valor al llamador; `print`/`IO.println`/`Console.WriteLine` escriben bytes en el flujo `stdout`.",
    examples: {
      python: "def sumar(a: int, b: int) -> int:\n    return a + b  # reutilizable\nprint(sumar(2, 3))",
      java: "int sumar(int a, int b) { return a + b; }\nvoid main() { IO.println(sumar(2, 3)); }",
      csharp: "static int Sumar(int a, int b) => a + b;\nConsole.WriteLine(Sumar(2, 3));",
    },
    commonMistake:
      "Escribir `print(resultado)` dentro de una función en vez de `return resultado`, obteniendo `None` cuando el calificador automático prueba la función.",
  },
  {
    slug: "alcance-scope",
    term: "Alcance (Scope)",
    category: "Funciones y Estructuras",
    moduleCode: "M1",
    shortDefinition:
      "Región del programa donde un identificador es visible y válido.",
    analogy:
      "Un pase interno de hospital: una credencial de quirófano solo existe dentro de esa sala, mientras un aviso en la recepción principal es visible para todos.",
    analogyLimit:
      "En Python un `if` o `for` NO crea un alcance nuevo (solo funciones, clases y comprensiones); en Java y C# cada par de llaves `{ }` sí crea un bloque de alcance.",
    technicalDefinition:
      "Regla de enlace léxico (LEGB en Python; block scoping en Java y C#) que determina la resolución de nombres y la vida útil de variables locales.",
    examples: {
      python: "if True:\n    x = 10\nprint(x)  # válido en Python (alcance de función/módulo)",
      java: "if (true) {\n    int x = 10;\n}\n// aquí x NO existe en Java",
      csharp: "if (true) {\n    int x = 10;\n}\n// aquí x NO existe en C#",
    },
    commonMistake:
      "Declarar una variable dentro de un `if` en Java o C# e intentar leerla después de cerrar la llave `}`.",
  },
  {
    slug: "lista-coleccion",
    term: "Lista / Colección dinámica",
    category: "Funciones y Estructuras",
    moduleCode: "M2",
    shortDefinition:
      "Estructura ordenada y redimensionable que guarda elementos accesibles por índice empezando en cero.",
    analogy:
      "Un tren de vagones numerados desde el 0 al que puedes acoplar o desacoplar vagones al final según crezca la carga.",
    analogyLimit:
      "Insertar un elemento al inicio (`insert(0, x)`) obliga a desplazar todos los elementos posteriores en memoria (O(n)), no es instantáneo como agregar al final.",
    technicalDefinition:
      "Arreglo dinámico respaldado por memoria contigua que crece geométricamente (`list` en Python, `ArrayList<T>` en Java, `List<T>` en C#).",
    examples: {
      python: "items = ['py', 'java']\nitems.append('c#')",
      java: "var items = new ArrayList<>(List.of(\"py\", \"java\"));\nitems.add(\"c#\");",
      csharp: "var items = new List<string> { \"py\", \"java\" };\nitems.Add(\"c#\");",
    },
    commonMistake:
      "Usar el índice `len(lista)` pensando que es el último elemento; como se cuenta desde `0`, el último índice válido es `len(lista) - 1`.",
  },
  {
    slug: "diccionario-mapa",
    term: "Diccionario / Mapa (Tabla Hash)",
    category: "Funciones y Estructuras",
    moduleCode: "M2",
    shortDefinition:
      "Colección de pares clave → valor que permite buscar, insertar y actualizar datos en tiempo promedio constante O(1).",
    analogy:
      "Un guardarropa donde entregas tu número de ficha (clave) y el encargado va directo a tu abrigo (valor) sin revisar todos los demás.",
    analogyLimit:
      "Las claves deben ser inmutables/hasheables y únicas; si insertas una clave repetida sobrescribes el valor previo.",
    technicalDefinition:
      "Estructura asociativa basada en función hash (`dict` en Python, `HashMap<K,V>` en Java, `Dictionary<K,V>` en C#).",
    examples: {
      python: "notas = {'Ana': 95, 'Luis': 88}\nprint(notas.get('Eva', 0))",
      java: "var notas = new HashMap<>(Map.of(\"Ana\", 95));\nIO.println(notas.getOrDefault(\"Eva\", 0));",
      csharp: "var notas = new Dictionary<string, int> { [\"Ana\"] = 95 };\nConsole.WriteLine(notas.GetValueOrDefault(\"Eva\", 0));",
    },
    commonMistake:
      "Acceder con `notas['Eva']` sin validar existencia y provocar `KeyError` (Python) o `KeyNotFoundException` (C#).",
  },
  {
    slug: "excepcion",
    term: "Excepción",
    category: "Calidad y Pruebas",
    moduleCode: "M2",
    shortDefinition:
      "Señal estructurada que interrumpe el flujo normal cuando ocurre una condición anómala en tiempo de ejecución.",
    analogy:
      "Una alarma de incendio que detiene la rutina del edificio y redirige a todos hacia el protocolo de evacuación específico.",
    analogyLimit:
      "Capturar una excepción genérica sin registrarla ni resolverla es como apagar la alarma mientras sigue el fuego: oculta bugs críticos.",
    technicalDefinition:
      "Objeto de error propagado por la pila de llamadas hasta encontrar un bloque `try/except` (Python) o `try/catch` (Java/C#) compatible.",
    examples: {
      python: "try:\n    n = int('abc')\nexcept ValueError:\n    n = 0",
      java: "try {\n    int n = Integer.parseInt(\"abc\");\n} catch (NumberFormatException e) {\n    IO.println(\"Formato inválido\");\n}",
      csharp: "try { int.Parse(\"abc\"); }\ncatch (FormatException) { Console.WriteLine(\"Formato inválido\"); }",
    },
    commonMistake:
      "Usar `except:` vacío en Python o `catch (Exception e) {}` en Java/C# silenciando fallos inesperados.",
  },
  {
    slug: "prueba-unitaria",
    term: "Prueba Unitaria",
    category: "Calidad y Pruebas",
    moduleCode: "M2",
    shortDefinition:
      "Código automatizado que verifica el comportamiento de una función o módulo aislado frente a entradas normales y casos borde.",
    analogy:
      "Probar cada freno de un avión en un banco hidráulico antes de ensamblarlo y despegar con pasajeros.",
    analogyLimit:
      "Que todas las pruebas unitarias pasen no garantiza que los servicios integrados funcionen bien juntos; se complementan con pruebas de integración y E2E.",
    technicalDefinition:
      "Caso determinista bajo patrón Arrange-Act-Assert ejecutado con runners como `pytest` (Python), `JUnit 5` (Java) o `xUnit` (C#).",
    examples: {
      python: "def test_iva():\n    assert calcular_iva(100) == 15",
      java: "@Test void pruebaIva() {\n    assertEquals(15.0, calcularIva(100));\n}",
      csharp: "[Fact] public void PruebaIva() => Assert.Equal(15.0, CalcularIva(100));",
    },
    commonMistake:
      "Escribir pruebas que solo comprueban el 'camino feliz' y olvidan probar cero, listas vacías o entradas inválidas.",
  },
  {
    slug: "asercion",
    term: "Aserción (Assertion)",
    category: "Calidad y Pruebas",
    moduleCode: "M2",
    shortDefinition:
      "Afirmación verificable que falla explícitamente la prueba si el valor obtenido difiere del resultado esperado.",
    analogy:
      "Un inspector de calidad con un calibrador: si la pieza mide 10.4 mm en lugar de 10.0 mm, detiene la línea inmediatamente.",
    analogyLimit:
      "En Python, `assert` en código de producción puede desactivarse con `-O`; para validar datos de usuario usa condicionales y excepciones explícitas.",
    technicalDefinition:
      "Predicado de verificación en frameworks de pruebas (`assert`, `assertEquals`, `Assert.Equal`) que produce diagnósticos precisos de diferencia.",
    examples: {
      python: "assert descuento(100) == 10",
      java: "assertEquals(10, descuento(100));",
      csharp: "Assert.Equal(10, Descuento(100));",
    },
    commonMistake:
      "Comparar números decimales flotantes con `==` exacto (`0.1 + 0.2 == 0.3`) en lugar de usar tolerancia (`pytest.approx` / delta).",
  },
  {
    slug: "tipado-estatico-vs-dinamico",
    term: "Tipado Estático vs. Dinámico",
    category: "Puente Multi-Lenguaje",
    moduleCode: "M3",
    shortDefinition:
      "Indica si los tipos se verifican antes de ejecutar el programa (Java 25, C# 14) o durante su ejecución (Python 3.14).",
    analogy:
      "Revisar que tu equipaje quepa en el medidor antes de pasar seguridad (estático) frente a descubrir en la puerta del avión que no cabe (dinámico).",
    analogyLimit:
      "Python admite anotaciones de tipo estáticas verificadas con herramientas como `mypy`/`pyright`, mientras Java y C# ofrecen inferencia con `var` sin perder tipado estático.",
    technicalDefinition:
      "Disciplina del sistema de tipos que determina en qué fase (compilación vs. runtime) se detectan incompatibilidades de contratos.",
    examples: {
      python: "total: int = 10  # anotación informativa en runtime",
      java: "var total = 10;  // el compilador fija int estáticamente",
      csharp: "var total = 10;  // el compilador fija int estáticamente",
    },
    commonMistake:
      "Pensar que `var` en Java o C# hace la variable dinámica como en Python; una vez inferida como `int`, no puede recibir un `String`.",
  },
  {
    slug: "jep-512-java-25",
    term: "JEP 512 (Java 25 Compact Source)",
    category: "Puente Multi-Lenguaje",
    moduleCode: "M3",
    shortDefinition:
      "Característica estándar de Java 25 LTS que permite escribir programas concisos con `void main()` y `IO.println()` sin declarar clases envolventes.",
    analogy:
      "Aprender a manejar en un auto automático moderno antes de saltar a un camión con 18 velocidades manuales.",
    analogyLimit:
      "En proyectos empresariales con múltiples archivos y paquetes seguirás definiendo clases explícitas, interfaces y paquetes estructurados.",
    technicalDefinition:
      "Compact Source Files and Instance Main Methods (JEP 512) integrados en JDK 25 LTS junto con la clase `java.lang.IO` importada automáticamente.",
    examples: {
      python: "print('Hola desde Python 3.14')",
      java: "void main() {\n    IO.println(\"Hola desde Java 25 LTS\");\n}",
      csharp: "Console.WriteLine(\"Hola desde C# 14\");",
    },
    commonMistake:
      "Olvidar los puntos y comas `;` o las llaves `{ }` al pasar desde Python, o intentar usar `System.out.println` innecesariamente cuando `IO.println` es más limpio.",
  },
  {
    slug: "tipo-valor-vs-referencia",
    term: "Tipo Valor vs. Tipo Referencia",
    category: "Puente Multi-Lenguaje",
    moduleCode: "M3",
    shortDefinition:
      "Los tipos valor copian su contenido completo al asignarse; los tipos referencia copian solo la dirección hacia el objeto compartido.",
    analogy:
      "Tipo valor es entregar una fotocopia impresa de una hoja; tipo referencia es compartir el enlace de un documento editable en línea.",
    analogyLimit:
      "En C# puedes crear tus propios tipos valor con `struct` y `record struct`, mientras en Java los tipos valor definidos por el usuario aún no existen como en C# (solo primitivos).",
    technicalDefinition:
      "Semántica de copia en asignación y paso de argumentos: `struct`/primitivos se copian por valor; `class`/colecciones se pasan por valor de la referencia.",
    examples: {
      python: "# Todo en Python es objeto en montón\na = 5; b = a  # int es inmutable",
      java: "int a = 5; int b = a; b = 9; // a sigue valiendo 5",
      csharp: "struct Punto { public int X; }\nvar p1 = new Punto { X = 1 }; var p2 = p1; p2.X = 9; // p1.X sigue siendo 1",
    },
    commonMistake:
      "Suponer que un `struct` en C# se comporta como una clase y esperar que mutar la copia afecte al original.",
  },
  {
    slug: "falso-amigo",
    term: "Falso Amigo Sintáctico (FCC)",
    category: "Puente Multi-Lenguaje",
    moduleCode: "M3",
    shortDefinition:
      "Construcción visualmente idéntica entre lenguajes que esconde semánticas distintas (como `/` entero o `==` en cadenas).",
    analogy:
      "Como 'actualmente' (en este momento) y 'actually' (en realidad): parecen gemelos, pero traducirlos igual cambia todo el sentido.",
    analogyLimit:
      "Una vez que conoces los 4 grandes falsos amigos entre Python, Java y C#, la transferencia entre lenguajes se vuelve rápida y predecible.",
    technicalDefinition:
      "Interferencia negativa en transferencia inter-lenguaje (False Cognate Construct) documentada en investigación de educación en informática.",
    examples: {
      python: "5 / 2   # 2.5 (flotante)\n'a' == 'a'  # compara contenido",
      java: "5 / 2   // 2 (entero!)\n\"a\".equals(\"a\") // compara contenido, NO ==",
      csharp: "5 / 2   // 2 (entero!)\n\"a\" == \"a\" // sobrecargado en string para contenido",
    },
    commonMistake:
      "Comparar `String` con `==` en Java: compara direcciones de memoria y puede devolver `false` aunque ambos textos tengan exactamente las mismas letras.",
  },
  {
    slug: "division-entera",
    term: "División Entera vs. Flotante",
    category: "Puente Multi-Lenguaje",
    moduleCode: "M3",
    shortDefinition:
      "En Python `/` siempre produce `float` y `//` trunca; en Java y C# `/` entre dos `int` descarta silenciosamente la parte decimal.",
    analogy:
      "Repartir 5 manzanas enteras entre 2 personas sin cuchillo: cada una recibe 2 manzanas completas y la sobrante se ignora.",
    analogyLimit:
      "Con números negativos, Python `//` redondea hacia menos infinito (`-5 // 2 == -3`), mientras Java y C# truncan hacia cero (`-5 / 2 == -2`).",
    technicalDefinition:
      "Operador sobrecargado por tipo de operandos en lenguajes estáticos frente a operadores diferenciados (`/` y `//`) en Python 3.",
    examples: {
      python: "5 / 2    # 2.5\n5 // 2   # 2",
      java: "5 / 2      // 2\n5.0 / 2    // 2.5",
      csharp: "5 / 2      // 2\n5.0 / 2    // 2.5",
    },
    commonMistake:
      "Calcular porcentajes en Java o C# con `(aciertos / total) * 100` siendo ambos `int`: siempre dará `0` si `aciertos < total`.",
  },
  {
    slug: "igualdad-identidad-vs-valor",
    term: "Igualdad por Valor vs. Identidad",
    category: "Puente Multi-Lenguaje",
    moduleCode: "M3",
    shortDefinition:
      "Diferencia entre comprobar si dos objetos tienen el mismo contenido (valor) o si son exactamente la misma instancia en memoria (identidad).",
    analogy:
      "Dos billetes de 10 dólares tienen el mismo valor, pero no son el mismo pedazo de papel físico con el mismo número de serie.",
    analogyLimit:
      "Java y Python mantienen cachés internos (String Pool / enteros pequeños) que a veces hacen coincidir `==` o `is` por accidente, creando bugs intermitentes.",
    technicalDefinition:
      "Python usa `==` (valor) e `is` (identidad); Java usa `.equals()` (valor) y `==` (identidad en objetos); C# sobrecarga `==` en `string` y ofrece `ReferenceEquals`.",
    examples: {
      python: "a = [1, 2]; b = [1, 2]\na == b  # True\na is b  # False",
      java: "var a = new String(\"ok\"); var b = new String(\"ok\");\na.equals(b); // true\na == b;      // false",
      csharp: "var a = new string(\"ok\"); var b = new string(\"ok\");\na == b; // true\nobject.ReferenceEquals(a, b); // false",
    },
    commonMistake:
      "Usar `==` para comparar strings leídos por entrada estándar en Java o usar `is` para comparar strings/números en Python.",
  },
  {
    slug: "complejidad-temporal",
    term: "Complejidad Temporal (Big-O)",
    category: "Calidad y Pruebas",
    moduleCode: "M5",
    shortDefinition:
      "Medida de cómo crece la cantidad de operaciones de un algoritmo conforme aumenta el tamaño `n` de sus datos de entrada.",
    analogy:
      "Buscar una palabra en un diccionario ordenado abriendo por la mitad (O(log n)) frente a leer página por página desde la letra A (O(n)).",
    analogyLimit:
      "Big-O ignora constantes multiplicativas; para entradas muy pequeñas (como 10 elementos), un algoritmo O(n²) sencillo puede ser más rápido que uno O(n log n).",
    technicalDefinition:
      "Cota asintótica superior del número de operaciones elementales en el peor caso en función del tamaño de entrada `n`.",
    examples: {
      python: "# O(1) en diccionario vs O(n) en lista\n'Ana' in notas_dict",
      java: "// O(1) promedio en HashMap\nnotasMap.containsKey(\"Ana\");",
      csharp: "// O(1) promedio en Dictionary\nnotasDict.ContainsKey(\"Ana\");",
    },
    commonMistake:
      "Anidar búsquedas lineales dentro de bucles (`for x in a: if x in b`) sobre colecciones grandes convirtiendo una tarea O(n) en O(n²).",
  },
];

export const GLOSSARY_BY_SLUG: Record<string, GlossaryTerm> = Object.fromEntries(
  GLOSSARY_TERMS.map((item) => [item.slug, item]),
);
