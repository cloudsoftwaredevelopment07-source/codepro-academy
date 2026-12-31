import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { loginErrorPath, readableAuthError } from "@/lib/auth/errors";
import { originFromIncomingRequest } from "@/lib/auth/get-url";
import { safeInternalPath } from "@/lib/auth/safe-next";
import {
  getPublicSupabasePublishableKey,
  getPublicSupabaseUrl,
  isSupabaseConfigured,
} from "@/lib/supabase/env";

const OTP_TYPES = new Set([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function applySessionCookies(from: NextResponse, to: NextResponse): NextResponse {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });
  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = from.headers.get(header);
    if (value) to.headers.set(header, value);
  }
  return to;
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const origin = originFromIncomingRequest(request);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const oauthError = url.searchParams.get("error");
  const oauthDescription = url.searchParams.get("error_description");
  const safeNext = safeInternalPath(url.searchParams.get("next"));

  if (oauthError) {
    const message =
      readableAuthError(oauthError, oauthDescription) ??
      "El proveedor de autenticación devolvió un error.";
    return NextResponse.redirect(new URL(loginErrorPath(message), origin));
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(
      new URL(loginErrorPath(readableAuthError("config") ?? "Falta configurar Supabase."), origin),
    );
  }

  let cookieResponse = NextResponse.next({ request });
  const supabase = createServerClient(
    getPublicSupabaseUrl(),
    getPublicSupabasePublishableKey(),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          cookieResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieResponse.cookies.set(name, value, options);
          });
          Object.entries(headers).forEach(([key, value]) => {
            cookieResponse.headers.set(key, value);
          });
        },
      },
    },
  );

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      const message =
        readableAuthError("callback", error.message) ??
        "No pudimos intercambiar el código de sesión.";
      return applySessionCookies(
        cookieResponse,
        NextResponse.redirect(new URL(loginErrorPath(message), origin)),
      );
    }
    return applySessionCookies(
      cookieResponse,
      NextResponse.redirect(new URL(safeNext, origin)),
    );
  }

  if (tokenHash && type && OTP_TYPES.has(type)) {
    const { error } = await supabase.auth.verifyOtp({
      type: type as "signup" | "invite" | "magiclink" | "recovery" | "email_change" | "email",
      token_hash: tokenHash,
    });
    if (error) {
      const message =
        readableAuthError(error.code ?? "callback", error.message) ??
        "No pudimos confirmar el enlace de correo.";
      return applySessionCookies(
        cookieResponse,
        NextResponse.redirect(new URL(loginErrorPath(message), origin)),
      );
    }
    const recoveryNext = type === "recovery" ? "/perfil" : safeNext;
    return applySessionCookies(
      cookieResponse,
      NextResponse.redirect(new URL(recoveryNext, origin)),
    );
  }

  const message =
    readableAuthError("missing_code") ??
    "El retorno de autenticación no incluyó un código de sesión.";
  return NextResponse.redirect(new URL(loginErrorPath(message), origin));
}
