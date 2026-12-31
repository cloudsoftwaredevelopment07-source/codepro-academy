import type { Language } from "@/content/schemas";

export interface PedagogicalErrorCard {
  ruleId: string;
  language: Language;
  title: string;
  line: number | null;
  whatHappened: string;
  analogy: string;
  whatToCheck: string[];
  glossarySlug: string;
  rawSummary: string;
}

interface ErrorRule {
  id: string;
  language: Language | "any";
  pattern: RegExp;
  title: string;
  whatHappened: string;
  analogy: string;
  whatToCheck: string[];
  glossarySlug: string;
}

/**
 * 48 reglas deterministas (18 Python 3.14 + 15 Java 25 LTS + 15 C# 14)
 * para convertir errores técnicos en tarjetas pedagógicas accionables en español.
 */
export const ERROR_RULES: ErrorRule[] = [
  // ================= PYTHON 3.14 (18 reglas) =================
  {
    id: "py-syntax-colon",
    language: "python",
    pattern: /SyntaxError:.*expected ':'/i,
    title: "Falta dos puntos (:) al final de la cabecera",
    whatHappened: "Python esperaba el carácter `:` para abrir un bloque después de `if`, `elif`, `else`, `for`, `while` o `def`.",
    analogy: "Como abrir un subtítulo sin anunciar que lo que sigue pertenece a esa sección.",
    whatToCheck: [
      "Revisa el final de la línea señalada y agrega `:`.",
      "Verifica que no cerraste un paréntesis de menos antes del `:`.",
    ],
    glossarySlug: "condicional",
  },
  {
    id: "py-syntax-generic",
    language: "python",
    pattern: /SyntaxError:/i,
    title: "Error de sintaxis en Python",
    whatHappened: "Python no pudo interpretar la estructura de la línea porque falta un símbolo, sobra un carácter o una palabra clave está mal escrita.",
    analogy: "Una frase con comillas o paréntesis abiertos sin cerrar que impide leer dónde termina la idea.",
    whatToCheck: [
      "Comprueba paréntesis `()`, corchetes `[]` y comillas `' '` / `\" \"` en esa línea y en la anterior.",
      "Si comparas igualdad usa `==`, no `=`.",
    ],
    glossarySlug: "expresion-vs-sentencia",
  },
  {
    id: "py-indentation-error",
    language: "python",
    pattern: /IndentationError:/i,
    title: "Error de indentación (sangría desalineada)",
    whatHappened: "Un bloque en Python no está alineado con múltiplos consistentes de 4 espacios.",
    analogy: "Una lista con viñetas desordenadas donde no se distingue qué punto pertenece a qué sección.",
    whatToCheck: [
      "Usa siempre 4 espacios por nivel tras `:`.",
      "No mezcles espacios y tabulaciones en el mismo bloque.",
    ],
    glossarySlug: "algoritmo",
  },
  {
    id: "py-tab-error",
    language: "python",
    pattern: /TabError:/i,
    title: "Mezcla de tabulaciones y espacios",
    whatHappened: "Python 3 prohíbe combinar caracteres Tab con espacios en la sangría del mismo archivo.",
    analogy: "Medir una pared en centímetros y otra en pulgadas en el mismo plano.",
    whatToCheck: ["Reemplaza las sangrías por bloques de 4 espacios usando la tecla Tab del editor."],
    glossarySlug: "algoritmo",
  },
  {
    id: "py-name-error",
    language: "python",
    pattern: /NameError: name '([^']+)' is not defined/i,
    title: "Nombre o variable no definida",
    whatHappened: "Intentaste usar una variable o función que aún no fue creada o tiene una letra diferente (mayúsculas/tildes).",
    analogy: "Llamar por un apodo a alguien que no ha sido registrado en la lista de asistentes.",
    whatToCheck: [
      "Revisa la ortografía exacta (Python distingue `total` de `Total`).",
      "Comprueba que definiste la variable antes de leerla y dentro del alcance adecuado.",
    ],
    glossarySlug: "variable",
  },
  {
    id: "py-unbound-local",
    language: "python",
    pattern: /UnboundLocalError:/i,
    title: "Variable local leída antes de asignarle valor",
    whatHappened: "Dentro de una función modificas una variable con el mismo nombre que una externa, por lo que Python la trata como local desde el inicio.",
    analogy: "Intentar leer una libreta personal nueva antes de haber escrito la primera línea en ella.",
    whatToCheck: [
      "Inicializa la variable dentro de la función o recíbela explícitamente como parámetro.",
    ],
    glossarySlug: "alcance-scope",
  },
  {
    id: "py-type-error-concat",
    language: "python",
    pattern: /TypeError:.*(can only concatenate str|unsupported operand type)/i,
    title: "Operación entre tipos incompatibles",
    whatHappened: "Intentaste sumar o operar un texto (`str`) con un número (`int`/`float`) o con `None`.",
    analogy: "Querer enchufar una manguera de agua en un contacto eléctrico.",
    whatToCheck: [
      "Usa f-strings `f\"Total: {valor}\"` para combinar texto y números.",
      "Si el valor vino de una función, verifica que tenga `return` y no esté devolviendo `None`.",
    ],
    glossarySlug: "tipo-de-dato",
  },
  {
    id: "py-type-error-callable",
    language: "python",
    pattern: /TypeError: '([^']+)' object is not callable/i,
    title: "Intentaste llamar como función algo que no es función",
    whatHappened: "Usaste paréntesis `()` sobre un dato (o sobrescribiste el nombre de una función con una variable, ej. `list = [1, 2]`).",
    analogy: "Intentar marcar por teléfono a un cuaderno de papel.",
    whatToCheck: [
      "Revisa si llamaste a una variable con el mismo nombre de una función (`sum`, `list`, `str`).",
      "Si querías multiplicar, escribe `*` explícitamente (`2 * (x + 1)`).",
    ],
    glossarySlug: "funcion",
  },
  {
    id: "py-type-error-args",
    language: "python",
    pattern: /TypeError:.*(missing \d+ required positional|takes \d+ positional arguments)/i,
    title: "Número incorrecto de argumentos al llamar la función",
    whatHappened: "Pasaste más o menos argumentos de los parámetros que la función declara en su definición `def`.",
    analogy: "Entregar solo 2 ingredientes a una receta que exige 3 obligatorios.",
    whatToCheck: [
      "Compara los parámetros de `def nombre(...)` con los valores enviados en la llamada.",
    ],
    glossarySlug: "funcion",
  },
  {
    id: "py-value-error",
    language: "python",
    pattern: /ValueError:/i,
    title: "Valor inválido para la operación",
    whatHappened: "El tipo era aceptado (por ejemplo `str`), pero su contenido no puede convertirse o incumple una regla (ej. `int('hola')`).",
    analogy: "Escribir la palabra 'azul' en un formulario donde piden tu edad numérica.",
    whatToCheck: [
      "Inspecciona el valor recibido antes de convertirlo con `int()` o `float()`.",
      "Maneja entradas de usuario con `try / except ValueError:`.",
    ],
    glossarySlug: "excepcion",
  },
  {
    id: "py-zero-division",
    language: "python",
    pattern: /ZeroDivisionError:/i,
    title: "División entre cero",
    whatHappened: "Tu código intentó dividir o calcular módulo `%` usando un divisor igual a `0`.",
    analogy: "Intentar repartir 10 manzanas en 0 platos: matemáticamente no está definido.",
    whatToCheck: [
      "Comprueba `if divisor == 0:` antes de dividir (por ejemplo cuando una lista está vacía y `len(notas) == 0`).",
    ],
    glossarySlug: "cortocircuito",
  },
  {
    id: "py-index-error",
    language: "python",
    pattern: /IndexError:/i,
    title: "Índice fuera del rango de la lista",
    whatHappened: "Intentaste acceder a una posición que no existe; recuerda que las listas empiezan en `0` y terminan en `len(lista) - 1`.",
    analogy: "Buscar el vagón número 5 en un tren que solo tiene 4 vagones (numerados 0, 1, 2, 3).",
    whatToCheck: [
      "Verifica la longitud con `len(lista)` antes de indexar.",
      "Prefiere `for elemento in lista:` para evitar errores de índice.",
    ],
    glossarySlug: "lista-coleccion",
  },
  {
    id: "py-key-error",
    language: "python",
    pattern: /KeyError:/i,
    title: "Clave no encontrada en el diccionario",
    whatHappened: "Consultaste `diccionario[clave]` con una clave que todavía no existe.",
    analogy: "Pedir el abrigo de la ficha #99 en un guardarropa donde esa ficha nunca se entregó.",
    whatToCheck: [
      "Usa `diccionario.get(clave, valor_por_defecto)` para leer de forma segura.",
      "Verifica mayúsculas, minúsculas y espacios en la clave.",
    ],
    glossarySlug: "diccionario-mapa",
  },
  {
    id: "py-attribute-error",
    language: "python",
    pattern: /AttributeError:/i,
    title: "Método o atributo inexistente en este tipo",
    whatHappened: "Intentaste llamar un método que no pertenece a ese objeto (o el objeto vale `None`).",
    analogy: "Buscar un volante en una bicicleta o pedirle `.append()` a un entero.",
    whatToCheck: [
      "Comprueba si la variable vale `None` (por ejemplo por olvidar `return`).",
      "Revisa el nombre exacto del método (`append` en listas, `add` en sets, `lower` en `str`).",
    ],
    glossarySlug: "return-vs-print",
  },
  {
    id: "py-assertion-error",
    language: "python",
    pattern: /AssertionError/i,
    title: "Falló una aserción de prueba",
    whatHappened: "El resultado devuelto por tu función no coincidió con el valor esperado por `assert`.",
    analogy: "El calibrador de calidad detectó una diferencia entre la medida real y la especificación.",
    whatToCheck: [
      "Imprime el resultado real de tu función con esa misma entrada y compáralo con lo esperado.",
      "Verifica casos límite (0, listas vacías, redondeos o `>=` vs `>`).",
    ],
    glossarySlug: "asercion",
  },
  {
    id: "py-recursion-error",
    language: "python",
    pattern: /RecursionError:/i,
    title: "Recursión infinita (desbordamiento de pila)",
    whatHappened: "Una función se llamó a sí misma sin alcanzar un caso base que detenga la cadena.",
    analogy: "Dos espejos enfrentados reflejándose sin fin hasta agotar la memoria de la pila.",
    whatToCheck: ["Define un caso base claro al inicio de la función y asegura que cada llamada reduzca el problema."],
    glossarySlug: "pila-y-monton",
  },
  {
    id: "py-module-not-found",
    language: "python",
    pattern: /ModuleNotFoundError:|ImportError:/i,
    title: "Módulo no encontrado",
    whatHappened: "Intentaste importar una biblioteca que no existe o no está instalada en el sandbox.",
    analogy: "Pedir una herramienta especializada que no viene en la caja estándar.",
    whatToCheck: [
      "Verifica que escribiste bien el nombre del módulo estándar (`math`, `dataclasses`, `collections`).",
    ],
    glossarySlug: "algoritmo",
  },
  {
    id: "py-timeout",
    language: "any",
    pattern: /TimeoutError:|excedió el límite|timed out/i,
    title: "Tiempo límite excedido (posible bucle infinito)",
    whatHappened: "El programa superó el tiempo máximo permitido sin finalizar.",
    analogy: "Un bucle `while` esperando una condición que nunca cambia dentro del ciclo.",
    whatToCheck: [
      "Revisa que todo `while` actualice su variable de progreso en cada iteración.",
      "Comprueba condiciones con `aporte <= 0` o incrementos faltantes.",
    ],
    glossarySlug: "bucle-while",
  },

  // ================= JAVA 25 LTS (15 reglas) =================
  {
    id: "java-semicolon",
    language: "java",
    pattern: /';' expected/i,
    title: "Falta punto y coma (;) en Java",
    whatHappened: "En Java cada sentencia debe cerrarse explícitamente con `;` al final.",
    analogy: "Como omitir el punto final entre oraciones: el compilador no sabe dónde acaba la orden.",
    whatToCheck: ["Revisa el final de la línea indicada (y la línea inmediatamente anterior) para añadir `;`."],
    glossarySlug: "jep-512-java-25",
  },
  {
    id: "java-cannot-find-symbol",
    language: "java",
    pattern: /cannot find symbol/i,
    title: "Símbolo no encontrado (variable, método o clase)",
    whatHappened: "Java no reconoce el nombre usado porque no se declaró, está fuera del bloque `{ }` o falta un `import`.",
    analogy: "Mencionar una herramienta que nunca sacaste de la caja o que dejaste en otra habitación.",
    whatToCheck: [
      "Comprueba mayúsculas/minúsculas (`IO.println`, `String`, `ArrayList`).",
      "Verifica si declaraste la variable dentro de un `if { }` e intentas leerla fuera.",
    ],
    glossarySlug: "alcance-scope",
  },
  {
    id: "java-incompatible-types",
    language: "java",
    pattern: /incompatible types:/i,
    title: "Tipos incompatibles en Java",
    whatHappened: "Intentaste asignar o retornar un valor de un tipo distinto al declarado estáticamente (por ejemplo `double` en `int` o `String` en `int`).",
    analogy: "Intentar guardar un número decimal en un casillero diseñado solo para enteros.",
    whatToCheck: [
      "Comprueba el tipo de retorno del método y el tipo de cada variable.",
      "Usa conversión explícita o cambia la declaración a `double`/`String` según corresponda.",
    ],
    glossarySlug: "tipado-estatico-vs-dinamico",
  },
  {
    id: "java-missing-return",
    language: "java",
    pattern: /missing return statement/i,
    title: "Falta sentencia return en alguna ruta del método",
    whatHappened: "El método declara devolver un tipo (ej. `String` o `int`), pero existe al menos un camino que termina sin `return`.",
    analogy: "Prometer un recibo a cada cliente pero olvidar entregarlo cuando el `if` es falso.",
    whatToCheck: ["Asegura un `return` final por defecto fuera de los `if`."],
    glossarySlug: "return-vs-print",
  },
  {
    id: "java-npe",
    language: "java",
    pattern: /NullPointerException/i,
    title: "Referencia nula (NullPointerException)",
    whatHappened: "Intentaste invocar un método o leer un campo sobre una referencia cuyo valor es `null`.",
    analogy: "Intentar abrir una puerta usando una tarjeta de acceso que no tiene habitación asignada.",
    whatToCheck: [
      "Comprueba `if (x != null && ...)` aprovechando el cortocircuito.",
      "Para strings usa `Objects.equals(a, b)` o `\"literal\".equals(variable)`.",
    ],
    glossarySlug: "cortocircuito",
  },
  {
    id: "java-array-oob",
    language: "java",
    pattern: /(ArrayIndexOutOfBoundsException|IndexOutOfBoundsException)/i,
    title: "Índice fuera de límites en Java",
    whatHappened: "Accediste a una posición negativa o `>= tamaño` en un arreglo o `List`.",
    analogy: "Pedir el elemento #4 de una lista de 3 elementos (índices válidos: 0, 1, 2).",
    whatToCheck: ["Usa `i < lista.size()` (estrictamente menor) o un bucle `for (var elem : lista)`."],
    glossarySlug: "lista-coleccion",
  },
  {
    id: "java-arithmetic-zero",
    language: "java",
    pattern: /ArithmeticException:.*\/ by zero/i,
    title: "División entera entre cero en Java",
    whatHappened: "Dividiste un entero `int` entre `0`, lo cual lanza `ArithmeticException`.",
    analogy: "Repartir un monto entre cero personas.",
    whatToCheck: ["Valida `if (total == 0) return 0.0;` antes de dividir."],
    glossarySlug: "division-entera",
  },
  {
    id: "java-number-format",
    language: "java",
    pattern: /NumberFormatException/i,
    title: "Texto no convertible a número en Java",
    whatHappened: "`Integer.parseInt` o `Double.parseDouble` recibió texto con letras o espacios.",
    analogy: "Intentar leer una palabra como si fuera una cifra monetaria.",
    whatToCheck: ["Aplica `.trim()` y envuelve la conversión en `try / catch (NumberFormatException e)`."],
    glossarySlug: "excepcion",
  },
  {
    id: "java-illegal-start",
    language: "java",
    pattern: /illegal start of (expression|type)/i,
    title: "Llave o bloque mal estructurado en Java",
    whatHappened: "Sobra o falta una llave `{` / `}` o escribiste una sentencia fuera de un método.",
    analogy: "Dejar un párrafo suelto fuera de cualquier capítulo del libro.",
    whatToCheck: [
      "Cuenta las llaves de apertura `{` y cierre `}`.",
      "En Java 25 JEP 512, coloca sentencias ejecutables dentro de `void main() { ... }`.",
    ],
    glossarySlug: "jep-512-java-25",
  },
  {
    id: "java-reached-eof",
    language: "java",
    pattern: /reached end of file while parsing/i,
    title: "Falta cerrar una llave `}` al final del archivo",
    whatHappened: "El compilador llegó al final del código esperando cerrar uno o más bloques `{`.",
    analogy: "Abrir un paréntesis en una carta y nunca cerrarlo.",
    whatToCheck: ["Añade la llave `}` faltante al final de tu método o `void main()`."],
    glossarySlug: "alcance-scope",
  },
  {
    id: "java-not-initialized",
    language: "java",
    pattern: /variable .* might not have been initialized/i,
    title: "Variable local usada antes de inicializarla",
    whatHappened: "Java exige asignar un valor inicial a toda variable local antes de leerla en cualquier ruta.",
    analogy: "Leer una celda de hoja de cálculo que todavía está vacía.",
    whatToCheck: ["Asigna un valor inicial al declarar la variable (ej. `int total = 0;`)."],
    glossarySlug: "variable",
  },
  {
    id: "java-already-defined",
    language: "java",
    pattern: /variable .* is already defined/i,
    title: "Variable declarada dos veces en el mismo alcance",
    whatHappened: "Volviste a poner el tipo (`int x = ...` o `var x = ...`) para una variable que ya existía en ese bloque.",
    analogy: "Registrar dos veces el mismo nombre en la misma mesa.",
    whatToCheck: ["Para cambiar su valor solo escribe `x = nuevoValor;` sin repetir el tipo."],
    glossarySlug: "alcance-scope",
  },
  {
    id: "java-bad-operand",
    language: "java",
    pattern: /bad operand types for binary operator/i,
    title: "Operador aplicado a tipos no compatibles",
    whatHappened: "Usaste un operador como `<`, `>`, `-` o `&&` con tipos que no lo soportan (por ejemplo `&&` con números o `<` con `String`).",
    analogy: "Intentar restar dos apellidos.",
    whatToCheck: ["Comprueba que las condiciones con `&&`/`||` evalúen expresiones `boolean`."],
    glossarySlug: "logica-booleana",
  },
  {
    id: "java-unclosed-string",
    language: "java",
    pattern: /unclosed string literal/i,
    title: "Cadena de texto sin comilla de cierre",
    whatHappened: "Abriste un texto con `\"` y olvidaste cerrarlo en la misma línea.",
    analogy: "Abrir una cita textual sin cerrarla.",
    whatToCheck: ["Java usa comillas dobles `\"...\"` para `String` y comillas simples `'a'` solo para un carácter `char`."],
    glossarySlug: "tipo-de-dato",
  },
  {
    id: "java-illegal-arg",
    language: "java",
    pattern: /IllegalArgumentException/i,
    title: "Argumento inválido detectado",
    whatHappened: "Un método rechazó el valor recibido porque viola sus reglas de entrada.",
    analogy: "Enviar una nota de 150 cuando el rango permitido es de 0 a 100.",
    whatToCheck: ["Revisa los límites válidos antes de invocar el método."],
    glossarySlug: "excepcion",
  },

  // ================= C# 14 / .NET 10 (15 reglas) =================
  {
    id: "cs-semicolon",
    language: "csharp",
    pattern: /CS1002:\s*; expected/i,
    title: "Falta punto y coma (;) en C#",
    whatHappened: "El compilador Roslyn esperaba `;` al final de la sentencia.",
    analogy: "Terminar una instrucción sin marcar el punto final.",
    whatToCheck: ["Agrega `;` al final de la línea señalada."],
    glossarySlug: "tipado-estatico-vs-dinamico",
  },
  {
    id: "cs-name-not-exist",
    language: "csharp",
    pattern: /CS0103:.*does not exist in the current context/i,
    title: "Identificador inexistente en el contexto actual (C#)",
    whatHappened: "Usaste una variable o método no declarado, mal escrito o fuera de su bloque `{ }`.",
    analogy: "Pedir un archivo por un nombre distinto al que tiene en la carpeta.",
    whatToCheck: [
      "Recuerda que C# distingue mayúsculas (`Console.WriteLine`, métodos en `PascalCase`).",
      "Verifica que la variable no haya quedado encerrada en un bloque `if { }` anterior.",
    ],
    glossarySlug: "alcance-scope",
  },
  {
    id: "cs-cannot-convert",
    language: "csharp",
    pattern: /CS0029:.*Cannot implicitly convert type/i,
    title: "Conversión implícita de tipo no permitida en C#",
    whatHappened: "El tipo de la expresión no coincide con el tipo esperado por la variable o el retorno.",
    analogy: "Intentar meter un texto en una variable tipada como `int` sin convertirlo.",
    whatToCheck: [
      "Usa `int.Parse(...)`, `double` explícito o corrige el tipo de retorno.",
      "Recuerda que `var` fija un tipo estático en compilación.",
    ],
    glossarySlug: "tipado-estatico-vs-dinamico",
  },
  {
    id: "cs-not-all-paths-return",
    language: "csharp",
    pattern: /CS0161:.*not all code paths return a value/i,
    title: "No todas las rutas del método devuelven un valor",
    whatHappened: "El método promete devolver un valor, pero hay al menos un caso donde no llega a ningún `return`.",
    analogy: "Un flujo de caja que olvida qué entregar cuando ningún `if` se cumple.",
    whatToCheck: ["Agrega un `return` de respaldo al final del método o usa una expresión `switch` con `_ => ...`."],
    glossarySlug: "return-vs-print",
  },
  {
    id: "cs-unassigned-local",
    language: "csharp",
    pattern: /CS0165:.*Use of unassigned local variable/i,
    title: "Variable local sin inicializar en C#",
    whatHappened: "Intentaste leer una variable local antes de asignarle valor en todas las rutas.",
    analogy: "Consultar un contador antes de ponerlo en cero.",
    whatToCheck: ["Inicializa la variable al declararla (`int total = 0;`)."],
    glossarySlug: "variable",
  },
  {
    id: "cs-already-defined",
    language: "csharp",
    pattern: /CS0128:.*already defined in this scope/i,
    title: "Variable duplicada en el mismo alcance (C#)",
    whatHappened: "Declaraste dos variables con el mismo nombre dentro del mismo bloque `{ }`.",
    analogy: "Etiquetar dos carpetas con el mismo código exacto.",
    whatToCheck: ["Para reasignar omite el tipo/palabra `var`."],
    glossarySlug: "alcance-scope",
  },
  {
    id: "cs-missing-member",
    language: "csharp",
    pattern: /CS1061:.*does not contain a definition for/i,
    title: "Propiedad o método inexistente en el tipo (C#)",
    whatHappened: "El tipo no tiene ese miembro (muy común confundir `.length`/`.size()` con `.Length`/`.Count` en C#).",
    analogy: "Usar la palabra en inglés de Python o Java en el ecosistema .NET.",
    whatToCheck: [
      "En C# los arreglos y strings usan `.Length`; `List<T>` y `Dictionary<K,V>` usan `.Count`.",
      "Los métodos siguen `PascalCase` (`.Add()`, `.ToLower()`, `.Trim()`).",
    ],
    glossarySlug: "falso-amigo",
  },
  {
    id: "cs-null-reference",
    language: "csharp",
    pattern: /NullReferenceException/i,
    title: "Referencia nula en C# (NullReferenceException)",
    whatHappened: "Intentaste acceder a una propiedad o método de un objeto que vale `null`.",
    analogy: "Intentar leer una página de un libro que no existe.",
    whatToCheck: ["Comprueba `if (x is not null)` o usa el operador seguro `x?.Propiedad`."],
    glossarySlug: "cortocircuito",
  },
  {
    id: "cs-index-oob",
    language: "csharp",
    pattern: /(IndexOutOfRangeException|ArgumentOutOfRangeException)/i,
    title: "Índice fuera de rango en C#",
    whatHappened: "El índice consultado es menor que `0` o mayor o igual que `.Length` / `.Count`.",
    analogy: "Pedir el asiento 10 en una fila de 8 asientos.",
    whatToCheck: ["Usa `foreach` o comprueba `i < lista.Count`."],
    glossarySlug: "lista-coleccion",
  },
  {
    id: "cs-key-not-found",
    language: "csharp",
    pattern: /KeyNotFoundException/i,
    title: "Clave ausente en Dictionary<K,V>",
    whatHappened: "Accediste a `dict[clave]` sin que esa clave exista todavía.",
    analogy: "Buscar una etiqueta que nunca fue registrada en el catálogo.",
    whatToCheck: ["Usa `dict.GetValueOrDefault(clave, 0)` o `dict.TryGetValue(clave, out var valor)`."],
    glossarySlug: "diccionario-mapa",
  },
  {
    id: "cs-divide-by-zero",
    language: "csharp",
    pattern: /DivideByZeroException/i,
    title: "División por cero en C#",
    whatHappened: "Intentaste dividir un número entero o `decimal` por `0`.",
    analogy: "Dividir un total en cero partes iguales.",
    whatToCheck: ["Comprueba `if (total == 0) return 0.0;` antes de realizar la división."],
    glossarySlug: "division-entera",
  },
  {
    id: "cs-format-exception",
    language: "csharp",
    pattern: /FormatException/i,
    title: "Error de formato al convertir texto (C#)",
    whatHappened: "`int.Parse` o `double.Parse` recibió una cadena que no representa un número válido.",
    analogy: "Intentar leer una fecha donde venía texto libre.",
    whatToCheck: ["Usa `int.TryParse(texto, out int numero)` para validar sin lanzar excepciones."],
    glossarySlug: "excepcion",
  },
  {
    id: "cs-missing-brace",
    language: "csharp",
    pattern: /CS1513:\s*} expected/i,
    title: "Falta llave de cierre `}` en C#",
    whatHappened: "Se abrió un bloque `{` sin su correspondiente cierre `}`.",
    analogy: "Abrir una caja dentro de otra y olvidar la tapa.",
    whatToCheck: ["Revisa el emparejamiento de llaves `{ }` de tu método o `struct`."],
    glossarySlug: "alcance-scope",
  },
  {
    id: "cs-top-level-order",
    language: "csharp",
    pattern: /CS8803:.*Top-level statements must precede/i,
    title: "Orden de top-level statements en C# 14",
    whatHappened: "En archivos con top-level statements, las declaraciones de `struct`, `class` o `record` deben ir DESPUÉS del código ejecutable principal.",
    analogy: "Poner los anexos del documento antes de la portada.",
    whatToCheck: ["Mueve tus definiciones de `struct`/`record`/`class` al final del archivo."],
    glossarySlug: "tipo-valor-vs-referencia",
  },
  {
    id: "cs-wrong-arg-count",
    language: "csharp",
    pattern: /CS7036:|CS1501:.*No overload for method/i,
    title: "Cantidad o tipo de argumentos incorrectos en C#",
    whatHappened: "Llamaste a un método con argumentos que no coinciden con ninguna de sus firmas.",
    analogy: "Entregar llaves de otro tamaño a una cerradura.",
    whatToCheck: ["Revisa cuántos parámetros espera el método y en qué orden."],
    glossarySlug: "funcion",
  },
];

export function extractErrorLine(rawError: string, language: Language): number | null {
  if (language === "python") {
    const matches = [...rawError.matchAll(/line (\d+)/gi)];
    const last = matches[matches.length - 1];
    return last ? Number(last[1]) : null;
  }
  if (language === "java") {
    const m = rawError.match(/\.java:(\d+):/i) ?? rawError.match(/line (\d+)/i);
    return m ? Number(m[1]) : null;
  }
  const csMatch = rawError.match(/\((\d+),\d+\):/) ?? rawError.match(/line (\d+)/i);
  return csMatch ? Number(csMatch[1]) : null;
}

export function translateError(rawError: string, language: Language): PedagogicalErrorCard | null {
  const cleaned = rawError.trim();
  if (!cleaned) return null;

  const line = extractErrorLine(cleaned, language);
  const firstLine = cleaned.split(/\r?\n/).filter(Boolean).slice(-1)[0] ?? cleaned.slice(0, 180);

  for (const rule of ERROR_RULES) {
    if (rule.language !== "any" && rule.language !== language) continue;
    if (rule.pattern.test(cleaned)) {
      return {
        ruleId: rule.id,
        language,
        title: rule.title,
        line,
        whatHappened: rule.whatHappened,
        analogy: rule.analogy,
        whatToCheck: rule.whatToCheck,
        glossarySlug: rule.glossarySlug,
        rawSummary: firstLine.slice(0, 220),
      };
    }
  }

  return {
    ruleId: "generic-fallback",
    language,
    title: "Error durante la compilación o ejecución",
    line,
    whatHappened:
      "El compilador o intérprete detectó un problema que impidió completar tu programa.",
    analogy:
      "El mensaje técnico indica exactamente dónde se detuvo la máquina nocional para que puedas inspeccionar esa línea.",
    whatToCheck: [
      "Lee la última línea del error técnico para identificar el tipo exacto.",
      "Revisa la línea señalada y la línea inmediatamente anterior.",
    ],
    glossarySlug: "excepcion",
    rawSummary: firstLine.slice(0, 220),
  };
}
