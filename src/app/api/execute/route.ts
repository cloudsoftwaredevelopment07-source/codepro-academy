import { NextResponse, type NextRequest } from "next/server";
import { getOptionalUser } from "@/lib/auth/require-user";
import { translateError } from "@/lib/errors/translator";
import { executeBodySchema } from "@/lib/execution/execute-schema";
import { OnlineCompilerProvider } from "@/lib/execution/online-compiler-provider";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeStudioPath } from "@/lib/studio/paths";

export async function POST(request: NextRequest) {
  const user = await getOptionalUser();
  if (!user) {
    return NextResponse.json(
      { error: "Inicia sesión para ejecutar código en el compilador remoto." },
      { status: 401 },
    );
  }

  const rl = await checkRateLimit(`execute:${user.id}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error:
          "Superaste el límite de ejecuciones por minuto. Espera unos segundos antes de volver a intentarlo.",
      },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON inválido." }, { status: 400 });
  }

  const parsed = executeBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parámetros de ejecución inválidos.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const provider = new OnlineCompilerProvider();
  if (!provider.isConfigured()) {
    return NextResponse.json(
      {
        error:
          "El motor remoto para Java 25 y C# 14 aún no tiene configurada la clave ONLINECOMPILER_API_KEY en el servidor. Puedes ejecutar proyectos multi-archivo de Python 3.14 directamente en tu navegador con Pyodide sin configuración externa.",
        unavailable: true,
      },
      { status: 503 },
    );
  }

  const data = parsed.data;
  const result =
    "files" in data
      ? await (() => {
          const normalizedFiles = data.files.map((f) => ({
            path: sanitizeStudioPath(f.path).normalized,
            content: f.content,
          }));
          const normalizedEntry = sanitizeStudioPath(data.entryFile).normalized;
          const entryCode =
            normalizedFiles.find((f) => f.path === normalizedEntry)?.content ?? "";
          return provider.execute({
            language: data.language,
            code: entryCode,
            files: normalizedFiles,
            entryFile: normalizedEntry,
            stdin: data.stdin ?? "",
          });
        })()
      : await provider.execute({
          language: data.language,
          code: data.code,
          stdin: data.stdin ?? "",
        });

  const pedagogicalError = result.stderr
    ? translateError(result.stderr, data.language)
    : null;

  return NextResponse.json({
    ...result,
    pedagogicalError,
  });
}
