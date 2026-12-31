<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# CodePro Academy — Contrato Técnico y Gobernanza

Laboratorio interactivo en español para aprender programación desde cero hasta nivel intermedio-avanzado en **Python 3.14**, **Java 25 LTS (JEP 512)** y **C# 14 (.NET 10 LTS)**.

## Stack obligatorio

- **Framework:** Next.js 16 App Router (`src/`), React 19, TypeScript `strict: true`, pnpm, Tailwind CSS v4, Radix UI + `lucide-react`.
- **Auth y DB:** `@supabase/ssr` + `@supabase/supabase-js` + PostgreSQL en Supabase con RLS estricto.
- **Puente de entorno (`next.config.ts` y `src/lib/supabase/env.ts`):**
  - `NEXT_PUBLIC_SUPABASE_URL` con fallback a `VITE_SUPABASE_URL`.
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` con fallback a `NEXT_PUBLIC_SUPABASE_ANON_KEY ?? VITE_SUPABASE_ANON_KEY`.
- **Editor:** CodeMirror 6 con `Compartment` para Python, Java y C#.
- **Ejecución:** Pyodide Web Worker (Python 3.14 en navegador con panel `stdin`, timeout 10 s) + `OnlineCompilerProvider` en `/api/execute` y `/api/submit`.
- **Certificaciones:** Open Badges 3.0 / W3C VC 2.0, `did:web`, firma `eddsa-rdfc-2022`, PNG `iTXt` (`openbadgecredential`), PDF con QR vía `@react-pdf/renderer`, LinkedIn.
- **PWA y Offline:** `src/app/manifest.ts`, iconos 192/512, auto-guardado silencioso (debounce 800 ms) hacia Supabase + respaldo transparente en IndexedDB.

## Reglas no negociables de UX

1. **Laptop-first + responsive real:** optimizado para `1280×800` y `1440×900` a ancho completo, adaptado sin desbordamiento a tablet (`768×1024`) y móvil (`375×812` y `320×568`).
2. **Sidebar bidireccional:** replegable y desplegable libremente (`~260px` ↔ `~64px` en laptop) con botón siempre visible y atajo `Ctrl+B` / `Cmd+B`; drawer en móvil.
3. **Navegación secuencial:** toda lección incluye breadcrumbs (`Ruta / Módulo / Sección / Lección X de Y`), barra de progreso y footer con `← Lección anterior`, `Siguiente lección →` y `Completar y avanzar →`.
4. **Cero botones de guardado local:** prohibido renderizar `"Guardar progreso en este dispositivo"`, `"Conservar datos en este dispositivo"`, `"Guardar localmente"` o textos similares. Solo indicador pasivo `● Sincronizado` / `Guardando...`.
5. **Auth sin fricción:** `/registro` auto-ingresa a `/dashboard` con `router.refresh()` cuando hay sesión; `/login` es para cuentas existentes; `/auth/callback` escribe cookies en la misma `NextResponse.redirect`; si `public.profiles` aún no existe (`42P01`/`PGRST205`), usa `user.user_metadata` sin expulsar al usuario.
6. **Estética dark de alto contraste:** fondo `#09090B` / `#0F1117`, superficies `#161922`, bordes `rgba(255,255,255,0.08)`, tipografía `Inter` / `Plus Jakarta Sans` + `JetBrains Mono` con `font-variant-ligatures: none` por defecto. Modo claro opcional en preferencias.

## Prohibiciones absolutas

- Nunca crear `middleware.ts` ni `src/middleware.ts`; usar `src/proxy.ts` (`export async function proxy`).
- Nunca instalar ni usar `monaco-editor` ni `@monaco-editor/react`.
- Nunca instalar ni usar `puppeteer`, `puppeteer-core` ni Chromium en runtime para PDFs.
- Nunca usar `any`, `@ts-ignore` ni `@ts-nocheck`.
- Nunca exponer secretos de servidor con prefijo `NEXT_PUBLIC_`.
- Nunca añadir encabezados globales `COOP`/`COEP`.
- RLS siempre con `(select auth.uid())`, `TO authenticated` / `TO anon`, `REVOKE ALL` e índices B-tree; `exercise_test_cases.is_hidden = true` nunca legible por clientes.
- Un `exit code 0` no aprueba: exigir reporte estructurado; `no_report` o `sys.exit`/`System.exit`/`Environment.Exit` = `cheat_detected`.
- Cero placeholders (`Lorem ipsum`, `Próximamente`, `TODO`) en UI pública, lecciones o glosario.

## Comandos

- `pnpm typecheck` · `pnpm lint` · `pnpm validate:content` · `pnpm test` · `pnpm build`
- `pnpm verify:checkpoint` — puerta de calidad para cada hito `H1`–`H6`
- `pnpm test:e2e` — Playwright (`1280×800`, `768×1024`, `375×812`, `320×568`)
