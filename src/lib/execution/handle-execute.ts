import { getOptionalUser } from "@/lib/auth/require-user";
import { getOnlineCompilerProvider } from "@/lib/execution/online-compiler-provider";
import { executeRequestSchema, type CodeExecutionProvider } from "@/lib/execution/types";
import { limitExecute } from "@/lib/ratelimit/limiter";

export async function handleExecute(
  request: Request,
  provider: CodeExecutionProvider = getOnlineCompilerProvider(),
): Promise<Response> {
  const user = await getOptionalUser();
  if (!user) {
    return Response.json(
      { error: "Necesitas iniciar sesión para ejecutar código en el laboratorio remoto." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo de la petición no es JSON válido." }, { status: 400 });
  }

  const parsed = executeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "La petición no es válida. Revisa el lenguaje, el tamaño del código y los archivos." },
      { status: 400 },
    );
  }

  const limit = await limitExecute(user.id);
  if (!limit.success) {
    return Response.json(
      { error: "Has alcanzado el límite de ejecuciones. Espera un momento e inténtalo de nuevo." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const result = await provider.runExploratory(parsed.data);
  if (result.exitCode === 503 && result.provider === "onlinecompiler-unconfigured") {
    return Response.json(result, { status: 503 });
  }
  return Response.json(result);
}
