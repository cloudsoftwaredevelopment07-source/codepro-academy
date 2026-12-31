import type { PedagogicalDiagnostic } from "@/lib/execution/types";

type Rule = {
  id: string;
  pattern: RegExp;
  quePaso: string;
  analogiaRapida: string;
  queRevisar: string;
  glossarySlug: string | null;
};

export const ERROR_RULES: Rule[] = [
  { id: "py-syntax", pattern: /SyntaxError/i, quePaso: "Python no pudo leer la instrucción porque la sintaxis está incompleta o mal escrita.", analogiaRapida: "Es como una oración sin punto o con una palabra en el sitio equivocado.", queRevisar: "Revisa paréntesis, comillas y dos puntos al final de if, for, while o def.", glossarySlug: "algoritmo" },
  { id: "py-colon", pattern: /expected ':'/i, quePaso: "Faltan los dos puntos que abren un bloque en Python.", analogiaRapida: "Los dos puntos son la puerta del bloque; sin ellos Python no sabe dónde empieza.", queRevisar: "Añade : al final de if, elif, else, for, while, def o class.", glossarySlug: "condicional" },
  { id: "py-indent-expected", pattern: /IndentationError: expected an indented block/i, quePaso: "Python esperaba un bloque indentado y encontró una línea al mismo nivel.", analogiaRapida: "Abriste una puerta y no entraste a la habitación.", queRevisar: "Indenta el cuerpo de if, for, while o def con cuatro espacios.", glossarySlug: "condicional" },
  { id: "py-indent-unexpected", pattern: /IndentationError: unexpected indent/i, quePaso: "Hay una indentación que no corresponde a ningún bloque abierto.", analogiaRapida: "Moviste un mueble a una habitación que no existe.", queRevisar: "Alinea la línea con el bloque correcto o elimina espacios de más.", glossarySlug: "alcance" },
  { id: "py-tab", pattern: /TabError/i, quePaso: "Se mezclaron tabuladores y espacios en la indentación.", analogiaRapida: "Usaste dos reglas distintas para medir el mismo estante.", queRevisar: "Usa solo espacios, preferiblemente cuatro por nivel.", glossarySlug: "alcance" },
  { id: "py-name", pattern: /NameError/i, quePaso: "Usaste un nombre que Python todavía no conoce.", analogiaRapida: "Llamaste a alguien por un nombre que nadie ha presentado.", queRevisar: "Revisa mayúsculas, que la variable exista antes de usarla y que no haya un error de tipeo.", glossarySlug: "variable" },
  { id: "py-type-operand", pattern: /TypeError: unsupported operand/i, quePaso: "Intentaste una operación entre tipos que no se pueden combinar.", analogiaRapida: "Sumaste litros con nombres de personas.", queRevisar: "Convierte los valores al tipo correcto antes de operar.", glossarySlug: "tipo-de-dato" },
  { id: "py-type-call", pattern: /TypeError: .*not callable/i, quePaso: "Intentaste llamar como función algo que no es una función.", analogiaRapida: "Pulsaste el timbre de un objeto que no tiene puerta.", queRevisar: "Comprueba si reasignaste el nombre de una función o si faltan corchetes en lugar de paréntesis.", glossarySlug: "funcion" },
  { id: "py-type-arg", pattern: /missing .* required positional argument/i, quePaso: "Llamaste a una función sin todos los argumentos obligatorios.", analogiaRapida: "Pediste un envío sin decir la dirección.", queRevisar: "Compara la llamada con la lista de parámetros.", glossarySlug: "parametro-vs-argumento" },
  { id: "py-index", pattern: /IndexError/i, quePaso: "Pediste una posición que no existe en la lista.", analogiaRapida: "Buscaste el asiento 10 en una fila de 3 sillas.", queRevisar: "Recuerda que el primer índice es 0 y el último es longitud menos uno.", glossarySlug: "indice" },
  { id: "py-key", pattern: /KeyError/i, quePaso: "Buscaste una clave que el diccionario no tiene.", analogiaRapida: "Abriste el archivador y pediste una etiqueta inexistente.", queRevisar: "Comprueba la clave con in o usa get si puede faltar.", glossarySlug: "diccionario" },
  { id: "py-value-literal", pattern: /ValueError: invalid literal/i, quePaso: "Intentaste convertir un texto que no representa el tipo pedido.", analogiaRapida: "Quisiste leer 'hola' como si fuera un número de casa.", queRevisar: "Valida la entrada antes de usar int() o float().", glossarySlug: "tipo-de-dato" },
  { id: "py-value-unpack", pattern: /too many values to unpack/i, quePaso: "Intentaste repartir más valores de los nombres disponibles.", analogiaRapida: "Había cuatro platos y solo tres puestos en la mesa.", queRevisar: "Ajusta la cantidad de variables o revisa qué devolvió la expresión.", glossarySlug: "variable" },
  { id: "py-zero", pattern: /ZeroDivisionError/i, quePaso: "El programa intentó dividir entre cero.", analogiaRapida: "Repartir galletas entre cero personas no tiene sentido.", queRevisar: "Comprueba el divisor antes de dividir.", glossarySlug: "entero" },
  { id: "py-attr", pattern: /AttributeError/i, quePaso: "El objeto no tiene el atributo o método que pediste.", analogiaRapida: "Le pediste a una bicicleta que abriera las puertas.", queRevisar: "Revisa el tipo real del valor y el nombre del método.", glossarySlug: "objeto" },
  { id: "py-recursion", pattern: /RecursionError/i, quePaso: "Una función se llamó a sí misma demasiadas veces.", analogiaRapida: "Dos espejos enfrentados sin un punto de parada.", queRevisar: "Añade un caso base que detenga la recursión.", glossarySlug: "funcion" },
  { id: "py-unbound", pattern: /UnboundLocalError/i, quePaso: "Usaste una variable local antes de asignarle un valor.", analogiaRapida: "Abriste un cuaderno por una página que todavía está en blanco.", queRevisar: "Asigna la variable antes de leerla o declara global si esa es la intención.", glossarySlug: "alcance" },
  { id: "py-module", pattern: /ModuleNotFoundError/i, quePaso: "Python no encontró el módulo que intentaste importar.", analogiaRapida: "Pediste un cajón de herramientas que no está en el taller.", queRevisar: "Revisa el nombre del módulo y si está disponible en este entorno.", glossarySlug: "modulo" },
  { id: "py-file", pattern: /FileNotFoundError/i, quePaso: "El programa buscó un archivo que no existe en esa ruta.", analogiaRapida: "Fuiste a un estante vacío con la etiqueta correcta pero sin el libro.", queRevisar: "Comprueba el nombre y la carpeta del archivo.", glossarySlug: "modulo" },
  { id: "py-eof", pattern: /EOFError/i, quePaso: "input() no recibió los datos que el programa esperaba.", analogiaRapida: "El programa hizo una pregunta y nadie contestó.", queRevisar: "Escribe las líneas necesarias en el panel de datos de entrada.", glossarySlug: "funcion" },
  { id: "java-symbol", pattern: /cannot find symbol/i, quePaso: "Java no encuentra una variable, método o clase con ese nombre.", analogiaRapida: "Buscaste una calle que no está en el mapa del compilador.", queRevisar: "Revisa mayúsculas, declaraciones e imports.", glossarySlug: "variable" },
  { id: "java-semicolon", pattern: /';' expected/i, quePaso: "Falta un punto y coma al final de una instrucción Java.", analogiaRapida: "La frase quedó sin punto final.", queRevisar: "Añade ; al terminar declaraciones y llamadas.", glossarySlug: "compilacion" },
  { id: "java-incompatible", pattern: /incompatible types/i, quePaso: "Asignaste un valor de un tipo a una variable de otro tipo incompatible.", analogiaRapida: "Intentaste guardar un texto en una casilla que solo admite números.", queRevisar: "Revisa el tipo declarado y el valor asignado.", glossarySlug: "tipado-estatico-dinamico" },
  { id: "java-npe", pattern: /NullPointerException/i, quePaso: "Usaste una referencia que en ese momento no apunta a ningún objeto.", analogiaRapida: "Intentaste abrir una puerta con una llave que no existe.", queRevisar: "Comprueba que el objeto se creó antes de usarlo.", glossarySlug: "referencia" },
  { id: "java-array", pattern: /ArrayIndexOutOfBoundsException/i, quePaso: "Pediste una posición fuera del arreglo.", analogiaRapida: "Buscaste un asiento que no existe en esa fila.", queRevisar: "Revisa el índice y la longitud del arreglo.", glossarySlug: "indice" },
  { id: "java-return", pattern: /missing return statement/i, quePaso: "Un método que promete devolver un valor termina sin return.", analogiaRapida: "La máquina terminó el trabajo y no entregó el producto.", queRevisar: "Añade return en todos los caminos del método.", glossarySlug: "retorno-vs-impresion" },
  { id: "java-init", pattern: /might not have been initialized/i, quePaso: "Usaste una variable local antes de asignarle un valor.", analogiaRapida: "Abriste un casillero que todavía no tiene contenido.", queRevisar: "Asigna la variable en todos los caminos antes de leerla.", glossarySlug: "variable" },
  { id: "java-main", pattern: /compact source file does not have main method|does not have a main method/i, quePaso: "Java no encontró el método main para empezar el programa.", analogiaRapida: "El edificio no tiene puerta de entrada.", queRevisar: "En Java 25 puedes usar void main() en un archivo fuente compacto.", glossarySlug: "funcion" },
  { id: "java-class", pattern: /class, interface, enum, or record expected/i, quePaso: "El compilador esperaba una declaración de tipo y encontró otra cosa.", analogiaRapida: "El formulario pedía el nombre del plano y recibió una instrucción suelta.", queRevisar: "Revisa si el archivo compacto o la clase están bien formados.", glossarySlug: "clase" },
  { id: "java-eof", pattern: /reached end of file while parsing/i, quePaso: "El archivo terminó antes de cerrar un bloque o un paréntesis.", analogiaRapida: "La receta se cortó a mitad de una frase.", queRevisar: "Cuenta llaves, paréntesis y comillas.", glossarySlug: "compilacion" },
  { id: "java-illegal", pattern: /illegal start of expression/i, quePaso: "Java encontró un símbolo donde no puede empezar una expresión.", analogiaRapida: "Empezaste una oración con un signo de puntuación suelto.", queRevisar: "Revisa operadores, llaves y puntos y coma cercanos.", glossarySlug: "compilacion" },
  { id: "cs-1002", pattern: /CS1002/i, quePaso: "Falta un punto y coma en C#.", analogiaRapida: "La instrucción quedó sin cierre.", queRevisar: "Añade ; al final de la línea señalada.", glossarySlug: "compilacion" },
  { id: "cs-0103", pattern: /CS0103/i, quePaso: "C# no encuentra el nombre que usaste.", analogiaRapida: "Llamaste a una variable que no está en esta habitación.", queRevisar: "Declara el nombre o revisa el alcance y las mayúsculas.", glossarySlug: "alcance" },
  { id: "cs-0029", pattern: /CS0029/i, quePaso: "No se puede convertir implícitamente un tipo a otro.", analogiaRapida: "Intentaste meter un texto en una casilla numérica.", queRevisar: "Convierte el valor o cambia el tipo declarado.", glossarySlug: "tipado-estatico-dinamico" },
  { id: "cs-0161", pattern: /CS0161/i, quePaso: "No todos los caminos del método devuelven un valor.", analogiaRapida: "Algunas salidas de la máquina no entregan el producto.", queRevisar: "Añade return en cada rama.", glossarySlug: "retorno-vs-impresion" },
  { id: "cs-0165", pattern: /CS0165/i, quePaso: "Usaste una variable local sin asignar.", analogiaRapida: "Leíste una hoja en blanco.", queRevisar: "Asigna la variable antes de usarla.", glossarySlug: "variable" },
  { id: "cs-1513", pattern: /CS1513/i, quePaso: "Falta cerrar una llave.", analogiaRapida: "Dejaste una habitación sin puerta de salida.", queRevisar: "Cuenta las llaves de apertura y cierre.", glossarySlug: "alcance" },
  { id: "cs-0117", pattern: /CS0117/i, quePaso: "El tipo no contiene el miembro que pediste.", analogiaRapida: "Buscaste un botón que ese aparato no tiene.", queRevisar: "Revisa el nombre del método o propiedad.", glossarySlug: "objeto" },
  { id: "cs-nre", pattern: /NullReferenceException/i, quePaso: "Usaste una referencia nula como si fuera un objeto.", analogiaRapida: "Intentaste llamar a un teléfono que no está conectado.", queRevisar: "Crea el objeto o comprueba null antes de usarlo.", glossarySlug: "referencia" },
  { id: "cs-index", pattern: /IndexOutOfRangeException/i, quePaso: "El índice está fuera de la colección.", analogiaRapida: "Pediste un asiento que no existe.", queRevisar: "Revisa el índice y Count o Length.", glossarySlug: "indice" },
  { id: "cs-format", pattern: /FormatException/i, quePaso: "El texto no tiene el formato esperado para convertirlo.", analogiaRapida: "Intentaste leer una palabra como si fuera un número.", queRevisar: "Valida la entrada o usa TryParse.", glossarySlug: "cadena" },
  { id: "cs-div0", pattern: /DivideByZeroException/i, quePaso: "Hubo una división entera entre cero.", analogiaRapida: "No se puede repartir entre cero personas.", queRevisar: "Comprueba el divisor antes de dividir.", glossarySlug: "entero" },
  { id: "cs-0246", pattern: /CS0246/i, quePaso: "C# no encuentra el tipo o el espacio de nombres.", analogiaRapida: "Pediste un plano que no está en la carpeta del proyecto.", queRevisar: "Revisa using y el nombre del tipo.", glossarySlug: "modulo" },
  { id: "cs-5001", pattern: /CS5001/i, quePaso: "El programa no tiene un punto de entrada válido.", analogiaRapida: "El edificio no tiene puerta principal.", queRevisar: "En C# 14 puedes usar instrucciones de nivel superior o un método Main.", glossarySlug: "funcion" },
  { id: "timeout", pattern: /tiempo de espera|timeout|time.?limit/i, quePaso: "El programa tardó demasiado y se detuvo.", analogiaRapida: "Dejaste una olla al fuego y nadie la apagó.", queRevisar: "Revisa bucles que no avanzan hacia la condición de salida.", glossarySlug: "bucle" },
];

function extractLine(raw: string): number | null {
  const match = raw.match(/line(?:a)?\s+(\d+)/i) ?? raw.match(/:(\d+):/);
  if (!match?.[1]) return null;
  return Number.parseInt(match[1], 10);
}

export function translateError(raw: string): PedagogicalDiagnostic {
  const rule = ERROR_RULES.find((item) => item.pattern.test(raw));
  if (!rule) {
    return {
      quePaso: "El programa se detuvo con un error que todavía no tiene una ficha específica.",
      linea: extractLine(raw),
      analogiaRapida: "Es como una alarma genérica: hay que leer el mensaje original con calma.",
      queRevisar: "Lee la última línea del error, ubica el número de línea y compara con el ejemplo de la lección.",
      glossarySlug: "depuracion",
      raw,
    };
  }

  return {
    quePaso: rule.quePaso,
    linea: extractLine(raw),
    analogiaRapida: rule.analogiaRapida,
    queRevisar: rule.queRevisar,
    glossarySlug: rule.glossarySlug,
    raw,
  };
}

export function translateMany(raw: string): PedagogicalDiagnostic[] {
  if (!raw.trim()) return [];
  return [translateError(raw)];
}
