import { describe, expect, it } from "vitest";
import { ERROR_RULES, translateError } from "@/lib/errors/translator";

const SAMPLES: Record<string, string> = {
  "py-syntax": "SyntaxError: invalid syntax",
  "py-colon": "SyntaxError: expected ':'",
  "py-indent-expected": "IndentationError: expected an indented block",
  "py-indent-unexpected": "IndentationError: unexpected indent",
  "py-tab": "TabError: inconsistent use of tabs and spaces",
  "py-name": "NameError: name 'x' is not defined",
  "py-type-operand": "TypeError: unsupported operand type(s) for +",
  "py-type-call": "TypeError: 'int' object is not callable",
  "py-type-arg": "TypeError: f() missing 1 required positional argument: 'n'",
  "py-index": "IndexError: list index out of range",
  "py-key": "KeyError: 'edad'",
  "py-value-literal": "ValueError: invalid literal for int()",
  "py-value-unpack": "ValueError: too many values to unpack",
  "py-zero": "ZeroDivisionError: division by zero",
  "py-attr": "AttributeError: 'int' object has no attribute 'append'",
  "py-recursion": "RecursionError: maximum recursion depth exceeded",
  "py-unbound": "UnboundLocalError: local variable 'x' referenced before assignment",
  "py-module": "ModuleNotFoundError: No module named 'foo'",
  "py-file": "FileNotFoundError: No such file",
  "py-eof": "EOFError: EOF when reading a line",
  "java-symbol": "error: cannot find symbol",
  "java-semicolon": "error: ';' expected",
  "java-incompatible": "error: incompatible types: String cannot be converted to int",
  "java-npe": "NullPointerException",
  "java-array": "ArrayIndexOutOfBoundsException: Index 3 out of bounds",
  "java-return": "error: missing return statement",
  "java-init": "variable x might not have been initialized",
  "java-main": "compact source file does not have main method",
  "java-class": "class, interface, enum, or record expected",
  "java-eof": "reached end of file while parsing",
  "java-illegal": "illegal start of expression",
  "cs-1002": "error CS1002: ; expected",
  "cs-0103": "error CS0103: The name 'x' does not exist",
  "cs-0029": "error CS0029: Cannot implicitly convert type",
  "cs-0161": "error CS0161: not all code paths return a value",
  "cs-0165": "error CS0165: Use of unassigned local variable",
  "cs-1513": "error CS1513: } expected",
  "cs-0117": "error CS0117: does not contain a definition",
  "cs-nre": "NullReferenceException",
  "cs-index": "IndexOutOfRangeException",
  "cs-format": "FormatException: Input string was not in a correct format",
  "cs-div0": "DivideByZeroException",
  "cs-0246": "error CS0246: The type or namespace name could not be found",
  "cs-5001": "error CS5001: Program does not contain a static Main method",
  timeout: "El programa superó el tiempo de espera",
};

describe("traductor pedagógico de errores", () => {
  it("tiene al menos 45 reglas", () => {
    expect(ERROR_RULES.length).toBeGreaterThanOrEqual(45);
  });

  it.each(ERROR_RULES.map((rule) => [rule.id]))("traduce la regla %s", (id) => {
    const sample = SAMPLES[id];
    expect(sample).toBeTruthy();
    const diagnostic = translateError(sample ?? "");
    expect(diagnostic.quePaso).not.toContain("ficha específica");
    expect(diagnostic.queRevisar.length).toBeGreaterThan(10);
  });
});
