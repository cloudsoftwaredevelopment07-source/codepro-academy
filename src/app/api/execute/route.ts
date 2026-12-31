import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { languageSchema } from "@/content/schemas";
import { getOptionalUser } from "@/lib/auth/require-user";
import { translateError } from "@/lib/errors/translator";
import { OnlineCompilerProvider } from "@/lib/execution/online-compiler-provider";
import { checkRateLimit } from "@/lib/rate-limit";

const executeBodySchema = z.object({
  language: languageSchema,
  code: z.string().min(1, "El código no puede estar vacío.").max(25_000),
  stdin: z.string().max(4_000).optional(),
});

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
          "El motor remoto para Java 25 y C# 14 aún no tiene configurada la clave ONLINECOMPILER_API_KEY en el servidor. Puedes ejecutar Python 3.14 directamente en tu navegador sin configuración externa.",
        unavailable: true,
      },
      { status: 503 },
    );
  }

  const result = await provider.execute({
    language: parsed.data.language,
    code: parsed.data.code,
    stdin: parsed.data.stdin ?? "",
  });

  const pedagogicalError = result.stderr
    ? translateError(result.stderr, parsed.data.language)
    : null;

  return NextResponse.json({
    ...result,
    pedagogicalError,
  });
}
