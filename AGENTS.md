<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# CodePro Academy — fuente única de verdad para agentes

Academia interactiva (español) de Python 3.14, Java 25 LTS (JEP 512) y C# 14 (.NET 10 LTS). Next.js 16 App Router en `src/`, React 19, TypeScript `strict`, pnpm, Tailwind CSS v4, Supabase SSR + RLS, CodeMirror 6, Pyodide + OnlineCompiler.io, Open Badges 3.0.

## Protocolo de relevo (cada sesión)

1. Lee `.project-state/CONTRACT.md`, `.project-state/FEATURE_LIST.json`, `.project-state/DECISIONS.md` y las últimas 120 líneas de `.project-state/PROGRESS_LOG.md`.
2. Ejecuta `pnpm verify:checkpoint`. Repara fallos previos antes de avanzar.
3. Toma el primer hito `in_progress` o `not_started` con dependencias `verified`.
4. Impleméntalo, añade tests reales, pasa el checkpoint, actualiza estado/logs, commit `feat(E#): ...`, `git push`.
5. Continúa con el siguiente hito hasta E9 `verified`. No pidas confirmación entre hitos.

## Comandos

- `pnpm dev` · `pnpm build` · `pnpm start`
- `pnpm typecheck` · `pnpm lint` · `pnpm test` · `pnpm validate:content`
- `pnpm verify:checkpoint` — puerta de calidad (prohibiciones, tipos, lint, contenido, tests, build, Playwright del hito)
- `pnpm test:e2e` — Playwright (320, 375, 768, 1280)

## Stack y rutas clave

- Auth: `@supabase/ssr`, `src/proxy.ts` (`export async function proxy`), `src/lib/auth/require-user.ts`
- Env públicas: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (puente desde `VITE_SUPABASE_*` en `next.config.ts`)
- Secretos solo servidor: `SUPABASE_SECRET_KEY`, `ONLINECOMPILER_API_KEY`, `OB3_ISSUER_PRIVATE_KEY_ED25519`, `UPSTASH_REDIS_*`
- Contenido: `src/content/` + `scripts/validate-content.mjs`
- Migraciones idempotentes: `supabase/migrations/` y `supabase/APPLY_ALL_IDEMPOTENT.sql`
- Salud: `GET /api/health` · Checklist: `DEPLOYMENT_CHECKLIST.md`

## Prohibiciones absolutas

- No crear `middleware.ts` ni `src/middleware.ts`. Usar `src/proxy.ts`.
- No instalar `monaco-editor`, `@monaco-editor/react`, `puppeteer`, `puppeteer-core` ni Chromium en runtime de PDF.
- No usar `any`, `@ts-ignore` ni `@ts-nocheck`.
- No exponer secretos con prefijo `NEXT_PUBLIC_`.
- RLS: siempre `(select auth.uid())`, `TO authenticated` o `TO anon`, `REVOKE ALL` previo e índice B-tree en columnas filtradas.
- Clientes nunca leen `exercise_test_cases` con `is_hidden = true`.
- No añadir COOP/COEP globales.
- Un `exit code 0` no aprueba: exigir reporte estructurado; `no_report` o salida prematura = `cheat_detected`.
- `font-variant-ligatures: none` por defecto.
- Cero placeholders (`Lorem ipsum`, `Próximamente`, `TODO`) en UI pública, lecciones o glosario. Todo en español.
- No borrar ni debilitar aserciones de tests ya aprobados.
- Build, typecheck y test no deben fallar si faltan secretos opcionales.

## Estado

Hitos E1–E9 en `.project-state/FEATURE_LIST.json`. Contrato inmutable en `.project-state/CONTRACT.md`.
