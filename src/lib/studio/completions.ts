import {
  autocompletion,
  snippetCompletion,
  type Completion,
  type CompletionContext,
  type CompletionResult,
  type CompletionSource,
} from "@codemirror/autocomplete";
import type { Extension } from "@codemirror/state";
import type { Language } from "@/content/schemas";
import type { StudioFileNode } from "@/lib/studio/types";

export interface IndexedSymbol {
  name: string;
  kind: "function" | "class" | "variable" | "method" | "type";
  filePath: string;
  signature?: string;
}

const PYTHON_STDLIB: Completion[] = [
  { label: "print", type: "function", detail: "Python builtin", info: "Imprime valores en stdout." },
  { label: "len", type: "function", detail: "Python builtin", info: "Devuelve la longitud de una colección o str." },
  { label: "range", type: "function", detail: "Python builtin", info: "Genera una secuencia de enteros." },
  { label: "enumerate", type: "function", detail: "Python builtin", info: "Itera entregando (índice, valor)." },
  { label: "zip", type: "function", detail: "Python builtin", info: "Empareja múltiples iterables elemento a elemento." },
  { label: "sorted", type: "function", detail: "Python builtin", info: "Retorna una nueva lista ordenada." },
  { label: "sum", type: "function", detail: "Python builtin", info: "Suma los elementos de un iterable numérico." },
  { label: "round", type: "function", detail: "Python builtin", info: "Redondea un número decimal." },
  { label: "input", type: "function", detail: "Python builtin", info: "Lee una línea desde stdin." },
  { label: "open", type: "function", detail: "Python builtin", info: "Abre un archivo del workspace virtual." },
  { label: "dataclasses", type: "namespace", detail: "stdlib", info: "Decorador @dataclass para modelos de datos." },
  { label: "dataclass", type: "function", detail: "dataclasses", info: "@dataclass genera __init__ y __repr__." },
  { label: "json", type: "namespace", detail: "stdlib", info: "Serialización y lectura de JSON (json.load / json.dumps)." },
  { label: "math", type: "namespace", detail: "stdlib", info: "Funciones matemáticas (sqrt, floor, ceil, pi)." },
  { label: "pathlib", type: "namespace", detail: "stdlib", info: "Manejo moderno de rutas con Path." },
  { label: "Path", type: "class", detail: "pathlib.Path", info: "Ruta orientada a objetos del sistema de archivos." },
  { label: "int", type: "type", detail: "tipo Python", info: "Número entero de precisión arbitraria." },
  { label: "float", type: "type", detail: "tipo Python", info: "Número decimal IEEE 754." },
  { label: "str", type: "type", detail: "tipo Python", info: "Cadena de texto Unicode inmutable." },
  { label: "bool", type: "type", detail: "tipo Python", info: "Valor lógico True o False." },
  { label: "list", type: "type", detail: "tipo Python", info: "Lista dinámica mutable." },
  { label: "dict", type: "type", detail: "tipo Python", info: "Diccionario clave-valor." },
  { label: "tuple", type: "type", detail: "tipo Python", info: "Secuencia ordenada inmutable." },
  { label: "set", type: "type", detail: "tipo Python", info: "Conjunto sin duplicados." },
  // Métodos frecuentes de list / dict / str
  { label: "append", type: "method", detail: "list.append(x)", info: "Agrega un elemento al final de la lista." },
  { label: "extend", type: "method", detail: "list.extend(it)", info: "Agrega múltiples elementos al final." },
  { label: "pop", type: "method", detail: "list/dict.pop()", info: "Extrae y retorna un elemento." },
  { label: "items", type: "method", detail: "dict.items()", info: "Itera sobre pares (clave, valor)." },
  { label: "keys", type: "method", detail: "dict.keys()", info: "Vista de claves del diccionario." },
  { label: "values", type: "method", detail: "dict.values()", info: "Vista de valores del diccionario." },
  { label: "get", type: "method", detail: "dict.get(k, default)", info: "Lee clave sin lanzar KeyError." },
  { label: "strip", type: "method", detail: "str.strip()", info: "Elimina espacios en blanco al inicio y final." },
  { label: "split", type: "method", detail: "str.split(sep)", info: "Divide una cadena en lista de partes." },
  { label: "join", type: "method", detail: "str.join(iterable)", info: "Une textos con este separador." },
  { label: "replace", type: "method", detail: "str.replace(a, b)", info: "Reemplaza subcadenas." },
  { label: "lower", type: "method", detail: "str.lower()", info: "Convierte el texto a minúsculas." },
  { label: "upper", type: "method", detail: "str.upper()", info: "Convierte el texto a mayúsculas." },
];

const PYTHON_SNIPPETS: Completion[] = [
  snippetCompletion(
    "def ${nombre}(${parametros}) -> ${None}:\n    ${pass}",
    { label: "def", detail: "snippet función", type: "keyword", boost: 20 },
  ),
  snippetCompletion(
    "for ${elemento} in ${iterable}:\n    ${pass}",
    { label: "for", detail: "snippet bucle for", type: "keyword", boost: 18 },
  ),
  snippetCompletion(
    "while ${condicion}:\n    ${pass}",
    { label: "while", detail: "snippet bucle while", type: "keyword", boost: 16 },
  ),
  snippetCompletion(
    "if ${condicion}:\n    ${pass}\nelse:\n    ${pass}",
    { label: "if", detail: "snippet condicional if/else", type: "keyword", boost: 18 },
  ),
  snippetCompletion(
    "try:\n    ${pass}\nexcept ${ValueError} as error:\n    print(error)",
    { label: "try", detail: "snippet try/except", type: "keyword", boost: 15 },
  ),
  snippetCompletion(
    "class ${Nombre}:\n    def __init__(self, ${valor}) -> None:\n        self.${valor} = ${valor}",
    { label: "class", detail: "snippet clase", type: "keyword", boost: 15 },
  ),
];

const JAVA_STDLIB: Completion[] = [
  { label: "IO.println", type: "function", detail: "Java 25 JEP 512", info: "Imprime una línea sin boilerplate System.out." },
  { label: "IO.readln", type: "function", detail: "Java 25 JEP 512", info: "Lee una línea desde entrada estándar." },
  { label: "String", type: "class", detail: "java.lang.String", info: "Texto inmutable en Java." },
  { label: "ArrayList", type: "class", detail: "java.util.ArrayList<T>", info: "Lista dinámica redimensionable." },
  { label: "HashMap", type: "class", detail: "java.util.HashMap<K, V>", info: "Mapa asociativo clave-valor." },
  { label: "List.of", type: "method", detail: "java.util.List", info: "Crea una lista inmutable compacta." },
  { label: "Map.of", type: "method", detail: "java.util.Map", info: "Crea un mapa inmutable compacto." },
  { label: "Math", type: "class", detail: "java.lang.Math", info: "Operaciones matemáticas (round, max, min, sqrt)." },
  { label: "Objects.equals", type: "method", detail: "java.util.Objects", info: "Compara dos referencias de forma segura contra null." },
  { label: "record", type: "keyword", detail: "Java 25", info: "Define una clase de datos inmutable." },
  { label: "switch", type: "keyword", detail: "Java 25", info: "Expresión o sentencia switch con pattern matching." },
  { label: "var", type: "keyword", detail: "Java inferencia estática", info: "Infiere el tipo local en tiempo de compilación." },
];

const JAVA_SNIPPETS: Completion[] = [
  snippetCompletion(
    'void main() {\n    IO.println("${Hola Java 25}");\n}',
    { label: "main", detail: "snippet Java 25 JEP 512", type: "keyword", boost: 24 },
  ),
  snippetCompletion(
    "for (var ${item} : ${coleccion}) {\n    ${}\n}",
    { label: "for", detail: "snippet enhanced for", type: "keyword", boost: 18 },
  ),
  snippetCompletion(
    "while (${condicion}) {\n    ${}\n}",
    { label: "while", detail: "snippet while", type: "keyword", boost: 15 },
  ),
  snippetCompletion(
    "if (${condicion}) {\n    ${}\n} else {\n    ${}\n}",
    { label: "if", detail: "snippet if/else", type: "keyword", boost: 18 },
  ),
  snippetCompletion(
    "try {\n    ${}\n} catch (${Exception} e) {\n    IO.println(e.getMessage());\n}",
    { label: "try", detail: "snippet try/catch", type: "keyword", boost: 15 },
  ),
  snippetCompletion(
    "public class ${Nombre} {\n    ${}\n}",
    { label: "class", detail: "snippet clase Java", type: "keyword", boost: 15 },
  ),
  snippetCompletion(
    "public record ${Nombre}(${String} ${campo}) {}",
    { label: "record", detail: "snippet record Java 25", type: "keyword", boost: 18 },
  ),
];

const CSHARP_STDLIB: Completion[] = [
  { label: "Console.WriteLine", type: "method", detail: "System.Console", info: "Escribe una línea en salida estándar." },
  { label: "Console.ReadLine", type: "method", detail: "System.Console", info: "Lee una línea desde stdin." },
  { label: "List", type: "class", detail: "System.Collections.Generic.List<T>", info: "Lista genérica dinámica (.Add, .Count)." },
  { label: "Dictionary", type: "class", detail: "Dictionary<TKey, TValue>", info: "Diccionario genérico (.TryGetValue, .Count)." },
  { label: "record", type: "keyword", detail: "C# 14", info: "Tipo referencia o struct inmutable con igualdad por valor." },
  { label: "struct", type: "keyword", detail: "C# 14", info: "Tipo valor copiado al asignar." },
  { label: "Select", type: "method", detail: "LINQ Enumerable.Select", info: "Proyecta cada elemento a una nueva forma." },
  { label: "Where", type: "method", detail: "LINQ Enumerable.Where", info: "Filtra elementos según un predicado." },
  { label: "OrderBy", type: "method", detail: "LINQ Enumerable.OrderBy", info: "Ordena ascendentemente por clave." },
  { label: "OrderByDescending", type: "method", detail: "LINQ", info: "Ordena descendentemente por clave." },
  { label: "FirstOrDefault", type: "method", detail: "LINQ", info: "Retorna el primer elemento o el valor por defecto." },
  { label: "Math", type: "class", detail: "System.Math", info: "Funciones matemáticas (.Round, .Max, .Sqrt)." },
  { label: "string.Join", type: "method", detail: "System.String", info: "Concatena una colección con un separador." },
];

const CSHARP_SNIPPETS: Completion[] = [
  snippetCompletion(
    'Console.WriteLine($"${mensaje}");',
    { label: "cw", detail: "snippet Console.WriteLine", type: "keyword", boost: 24 },
  ),
  snippetCompletion(
    "foreach (var ${item} in ${coleccion})\n{\n    ${}\n}",
    { label: "foreach", detail: "snippet foreach C#", type: "keyword", boost: 22 },
  ),
  snippetCompletion(
    "for (int ${i} = 0; ${i} < ${limite}; ${i}++)\n{\n    ${}\n}",
    { label: "for", detail: "snippet for C#", type: "keyword", boost: 18 },
  ),
  snippetCompletion(
    "while (${condicion})\n{\n    ${}\n}",
    { label: "while", detail: "snippet while C#", type: "keyword", boost: 15 },
  ),
  snippetCompletion(
    "if (${condicion})\n{\n    ${}\n}\nelse\n{\n    ${}\n}",
    { label: "if", detail: "snippet if/else C#", type: "keyword", boost: 18 },
  ),
  snippetCompletion(
    "try\n{\n    ${}\n}\ncatch (${Exception} ex)\n{\n    Console.WriteLine(ex.Message);\n}",
    { label: "try", detail: "snippet try/catch C#", type: "keyword", boost: 15 },
  ),
  snippetCompletion(
    "public class ${Nombre}\n{\n    ${}\n}",
    { label: "class", detail: "snippet class C#", type: "keyword", boost: 15 },
  ),
  snippetCompletion(
    "public record ${Nombre}(${string} ${Propiedad});",
    { label: "record", detail: "snippet record C# 14", type: "keyword", boost: 20 },
  ),
];

const KEYWORD_BLOCKLIST = new Set([
  "if",
  "else",
  "elif",
  "for",
  "while",
  "return",
  "switch",
  "catch",
  "try",
  "new",
  "true",
  "false",
  "null",
  "None",
  "True",
  "False",
  "using",
  "import",
  "package",
  "namespace",
]);

/**
 * Capa 3: indexador de símbolos del workspace en tiempo real.
 * Extrae funciones, métodos, clases, records, structs y variables definidas en todos los archivos.
 */
export function indexWorkspaceSymbols(files: StudioFileNode[]): IndexedSymbol[] {
  const seen = new Map<string, IndexedSymbol>();

  const register = (sym: IndexedSymbol) => {
    if (!sym.name || sym.name.length < 2 || KEYWORD_BLOCKLIST.has(sym.name)) return;
    const key = `${sym.name}::${sym.filePath}`;
    if (!seen.has(key)) {
      seen.set(key, sym);
    }
  };

  for (const file of files) {
    if (file.isFolder || !file.content) continue;
    const path = file.path;
    const lower = path.toLowerCase();
    const lines = file.content.split(/\r?\n/);

    for (const line of lines) {
      if (lower.endsWith(".py")) {
        const fnMatch = line.match(/^\s*def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)/);
        if (fnMatch?.[1]) {
          register({
            name: fnMatch[1],
            kind: line.startsWith(" ") ? "method" : "function",
            filePath: path,
            signature: `${fnMatch[1]}(${fnMatch[2]?.trim() ?? ""})`,
          });
          continue;
        }
        const clsMatch = line.match(/^\s*class\s+([A-Za-z_][A-Za-z0-9_]*)/);
        if (clsMatch?.[1]) {
          register({ name: clsMatch[1], kind: "class", filePath: path });
          continue;
        }
        const varMatch = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*(?::[^=]+)?=\s*/);
        if (varMatch?.[1]) {
          register({ name: varMatch[1], kind: "variable", filePath: path });
        }
      } else if (lower.endsWith(".java")) {
        const typeMatch = line.match(
          /\b(?:class|interface|enum|record)\s+([A-Za-z_][A-Za-z0-9_]*)/,
        );
        if (typeMatch?.[1]) {
          register({ name: typeMatch[1], kind: "class", filePath: path });
        }
        const methodMatch = line.match(
          /^\s*(?:public|private|protected)?\s*(?:static\s+)?[A-Za-z0-9_<>\[\], ?]+\s+([a-z][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*\{?/,
        );
        if (methodMatch?.[1] && methodMatch[1] !== "main") {
          register({
            name: methodMatch[1],
            kind: "method",
            filePath: path,
            signature: `${methodMatch[1]}(${methodMatch[2]?.trim() ?? ""})`,
          });
        }
        const varMatch = line.match(
          /^\s*(?:var|int|double|boolean|String|long|float)\s+([a-z][A-Za-z0-9_]*)\s*=/,
        );
        if (varMatch?.[1]) {
          register({ name: varMatch[1], kind: "variable", filePath: path });
        }
      } else if (lower.endsWith(".cs")) {
        const typeMatch = line.match(
          /\b(?:class|interface|enum|record|struct)\s+([A-Za-z_][A-Za-z0-9_]*)/,
        );
        if (typeMatch?.[1]) {
          register({ name: typeMatch[1], kind: "class", filePath: path });
        }
        const methodMatch = line.match(
          /^\s*(?:public|private|internal|protected)?\s*(?:static\s+)?(?:async\s+)?[A-Za-z0-9_<>\[\], ?]+\s+([A-Z][A-Za-z0-9_]*)\s*\(([^)]*)\)/,
        );
        if (methodMatch?.[1]) {
          register({
            name: methodMatch[1],
            kind: "method",
            filePath: path,
            signature: `${methodMatch[1]}(${methodMatch[2]?.trim() ?? ""})`,
          });
        }
        const varMatch = line.match(
          /^\s*(?:var|int|double|decimal|bool|string)\s+([a-z_][A-Za-z0-9_]*)\s*=/,
        );
        if (varMatch?.[1]) {
          register({ name: varMatch[1], kind: "variable", filePath: path });
        }
      }
    }
  }

  return Array.from(seen.values());
}

export function getLanguageStdlibCompletions(language: Language): Completion[] {
  if (language === "python") return [...PYTHON_SNIPPETS, ...PYTHON_STDLIB];
  if (language === "java") return [...JAVA_SNIPPETS, ...JAVA_STDLIB];
  return [...CSHARP_SNIPPETS, ...CSHARP_STDLIB];
}

export function createStudioCompletionSource(
  language: Language,
  getWorkspaceFiles: () => StudioFileNode[],
): CompletionSource {
  const baseCompletions = getLanguageStdlibCompletions(language);

  return (context: CompletionContext): CompletionResult | null => {
    const word = context.matchBefore(/[A-Za-z_][A-Za-z0-9_.]*/);
    if (!word && !context.explicit) return null;

    const from = word ? word.from : context.pos;
    const workspaceSymbols = indexWorkspaceSymbols(getWorkspaceFiles());

    const symbolCompletions: Completion[] = workspaceSymbols.map((sym) => ({
      label: sym.name,
      type: sym.kind === "class" ? "class" : sym.kind === "variable" ? "variable" : "function",
      detail: sym.filePath,
      info: sym.signature ? `Definido en ${sym.filePath}: ${sym.signature}` : `Símbolo en ${sym.filePath}`,
      boost: 10,
    }));

    return {
      from,
      options: [...baseCompletions, ...symbolCompletions],
      validFor: /^[A-Za-z0-9_.]*$/,
    };
  };
}

export function buildStudioAutocompletion(
  language: Language,
  getWorkspaceFiles: () => StudioFileNode[],
): Extension {
  return autocompletion({
    override: [createStudioCompletionSource(language, getWorkspaceFiles)],
    activateOnTyping: true,
    maxRenderedOptions: 24,
  });
}
