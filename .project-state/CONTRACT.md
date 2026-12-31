# Contrato Técnico Inmutable — CodePro Academy

Este documento traslada las secciones 1 y 2 del encargo. No se relaja sin decisión registrada en `DECISIONS.md`.

## 1. Reconciliación con infraestructura preexistente

El propietario ya creó:

- Repositorio GitHub `codepro-academy` conectado a Vercel (preset inicial Vite).
- Proyecto Supabase con Google OAuth y tabla previa `public.user_progress`.
- Variables iniciales en Vercel: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

Reglas de reconciliación:

1. `vercel.json` en la raíz con `"framework": "nextjs"` para anular el preset Vite.
2. `next.config.ts` resuelve `NEXT_PUBLIC_SUPABASE_URL` con fallback a `process.env.VITE_SUPABASE_URL`, y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` con fallback a `process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY`. El código de la app lee solo las variables `NEXT_PUBLIC_SUPABASE_*`.
3. Migraciones 100% idempotentes. Una migración optimiza `public.user_progress` (índice B-tree en `user_id`, `TO authenticated`, `(select auth.uid()) = user_id`) y la integra con el modelo curricular. `supabase/APPLY_ALL_IDEMPOTENT.sql` consolida todas las migraciones en orden.
4. Degradación elegante: `pnpm build`, `pnpm typecheck` y `pnpm test` no fallan si faltan `SUPABASE_SECRET_KEY`, `ONLINECOMPILER_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` u `OB3_ISSUER_PRIVATE_KEY_ED25519`.
5. Clientes perezosos en tiempo de ejecución, nunca en top-level al importar.
6. Sin `UPSTASH_REDIS_*`: limitador en memoria con aviso estructurado; Upstash real cuando existan las variables.
7. Sin `ONLINECOMPILER_API_KEY`: el proveedor remoto responde HTTP 503 amigable en español; Pyodide sigue ejecutando Python en el navegador; los tests usan `MockExecutionProvider`.
8. Sin `OB3_ISSUER_PRIVATE_KEY_ED25519`: en `NODE_ENV === 'test'` se genera una pareja efímera determinista; en producción se devuelve error controlado.
9. `GET /api/health` informa `configured` vs `missing_env` sin exponer secretos. `DEPLOYMENT_CHECKLIST.md` documenta las variables.

## 2. Stack obligatorio

- Framework: Next.js 16 (App Router, `src/`, React 19, TypeScript `strict: true`, pnpm).
- UI: Tailwind CSS v4 + componentes accesibles estilo shadcn/ui (Radix UI + lucide-react).
- Auth y DB: `@supabase/ssr` + `@supabase/supabase-js` + PostgreSQL en Supabase con RLS estricto.
- Validación: zod en Route Handlers, Server Actions y carga de contenido.
- Editor: CodeMirror 6 (`@codemirror/view`, `state`, `commands`, `autocomplete`, `lint`, `lang-python`, `lang-java`, `@replit/codemirror-lang-csharp` con fallback a `@codemirror/legacy-modes/mode/clike`).
- Ejecución híbrida: Pyodide en Web Worker + `CodeExecutionProvider` / `OnlineCompilerProvider` (Python 3.14, OpenJDK 25, .NET SDK 10).
- Rate limiting y caché: `@upstash/redis` + `@upstash/ratelimit`.
- Credenciales: Open Badges 3.0 / W3C VC Data Model 2.0, firma Ed25519 (`eddsa-rdfc-2022`), `did:web` (`/.well-known/did.json`), PNG iTXt (`openbadgecredential`), BitstringStatusListEntry, PDF con QR (`@react-pdf/renderer` + `qrcode`).
- PWA: `src/app/manifest.ts` + Serwist compatible con Next.js 16 + `idb`.
- Testing: Vitest + Testing Library + Playwright (desktop, 375×667 y reflow 320 px).

## Prohibiciones absolutas

Si se viola una, el checkpoint debe fallar.

1. Nunca crear `middleware.ts` ni `src/middleware.ts`. Next.js 16 exige `src/proxy.ts` exportando `export async function proxy(request: NextRequest)`.
2. Nunca instalar ni usar `monaco-editor` ni `@monaco-editor/react`.
3. Nunca instalar ni usar `puppeteer`, `puppeteer-core` ni Chromium en runtime para PDFs.
4. Nunca usar `any` ni desactivar reglas estrictas con `@ts-ignore` / `@ts-nocheck`.
5. Nunca exponer `SUPABASE_SECRET_KEY`, `ONLINECOMPILER_API_KEY` ni `OB3_ISSUER_PRIVATE_KEY_ED25519` con prefijo `NEXT_PUBLIC_` ni en código cliente.
6. Nunca escribir políticas RLS con `auth.uid()` sin envolver: siempre `(select auth.uid())`, `TO authenticated` o `TO anon`, `REVOKE ALL` previo e índice B-tree en columnas filtradas.
7. Nunca permitir que clientes (`anon` o `authenticated`) lean filas de `exercise_test_cases` con `is_hidden = true`.
8. Nunca añadir encabezados globales COOP/COEP que rompan Google OAuth; usar panel de stdin precargable para `input()` en Pyodide.
9. Nunca aceptar código de salida 0 de un sandbox como prueba aprobada: exigir reporte estructurado con conteo exacto de casos esperados, reprobando `no_report` o salidas prematuras (`sys.exit`, `System.exit`, `Environment.Exit`).
10. Nunca activar ligaduras tipográficas de programación por defecto (`font-variant-ligatures: none`; solo opcional en preferencias).
11. Nunca dejar textos placeholder (`Lorem ipsum`, `Próximamente`, `TODO`) en módulos, lecciones, glosario ni páginas públicas. Toda la interfaz y el contenido pedagógico en español claro, cercano y riguroso.

## Hitos

E1 → E9 secuenciales. Un hito solo pasa a `verified` si `pnpm verify:checkpoint` termina en verde y su DoD está cubierto.
