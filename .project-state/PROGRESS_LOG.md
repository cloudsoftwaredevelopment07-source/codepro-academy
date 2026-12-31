# Bitácora de progreso — CodePro Academy v2

## 2026-12-31 — Paso 0: Limpieza y gobernanza

- Rama creada desde `origin/main`: `cursor/rebuild-codepro-academy-d241`.
- Código previo eliminado (`src/`, `public/`, `.project-state/`, `e2e/`, `tests/`, `scripts/`, `supabase/`, `.github/`), preservando `.git/`, `.gitignore`, `vercel.json` (`"framework": "nextjs"`) y dependencias.
- Creados `AGENTS.md`, `.project-state/FEATURE_LIST.json` (`H1`..`H6`), `.project-state/PROGRESS_LOG.md` y `scripts/verify-checkpoint.mjs`.
- Inicio de Hito H1.

## 2026-12-31 — H1 verificado

- Implementado Next.js 16 con `src/proxy.ts` (sin `middleware.ts`), puente de variables `NEXT_PUBLIC_*`/`VITE_*` y `GET /api/health`.
- Construida landing comercial dark (`/`) con comparador interactivo en vivo Python 3.14 / Java 25 LTS (JEP 512) / C# 14, metodología PRIMM + Ondas Semánticas, mapa interactivo M0–M7, muestra del Glosario Vivo y tarjeta Open Badges 3.0.
- Implementado auth sin fricción (`/registro` con auto-ingreso a `/dashboard`, `/login`, `/recuperar-contrasena`, `/auth/callback` escribiendo cookies sobre la misma `NextResponse.redirect`) con tolerancia a `public.profiles` aún no migrada.
- Construido `AppShell` laptop-first con sidebar bidireccional colapsable (`264px` ↔ `64px`, `Ctrl/Cmd+B`, drawer móvil + barra inferior), `/dashboard`, `/aprender`, `/glosario`, `/certificados`, `/perfil`, `/privacidad` y `/terminos`.
- Migración idempotente `supabase/migrations/0001_core_profiles_progress.sql`.
- `pnpm verify:checkpoint` en verde (typecheck, lint, 5/5 tests, build Next.js 16).

## 2026-12-31 — H2 verificado

- Migración idempotente `supabase/migrations/0002_curriculum_glossary.sql` (`tracks`, `modules`, `sections`, `lessons`, `glossary_terms` con GIN español, `lesson_glossary_links`, `user_lesson_progress` con RLS `(select auth.uid())`).
- Catálogo pedagógico validado con Zod (`pnpm validate:content`) y sincronizado en `supabase/seed.sql`: 3 rutas, 8 módulos (M0–M7), 12 lecciones completas (M0: 3, M1: 4, M2: 2, M3: 3) y 30 términos reales del Glosario Vivo con los 5 bloques obligatorios.
- Implementados `/aprender`, `/aprender/[moduleSlug]/[lessonSlug]` (breadcrumbs, progreso visual, Onda Semántica, estaciones PRIMM, Tarjetas de Falso Amigo, `<GlossaryPopover>` desktop/móvil y footer persistente `← Lección anterior` / `Completar y avanzar →` / `Siguiente lección →`), `/glosario` y `GET/POST /api/progress`.
- `pnpm verify:checkpoint` en verde (typecheck, lint, validate:content, 8/8 tests, build Next.js 16).

## 2026-12-31 — H3 verificado

- Implementado `<CodeWorkspace>` con divisores arrastrables horizontal (Teoría | Editor+Consola) y vertical (Editor | Consola) en laptop, y pestañas limpias (*Teoría / Código / Consola*) en móvil.
- Implementado `<CodeLabEditor>` sobre **CodeMirror 6** (sin Monaco) con `Compartment` para conmutación dinámica Python 3.14 / Java 25 / C# 14 (`@replit/codemirror-lang-csharp` + fallback `clike`), tema dark, `JetBrains Mono` con ligaduras desactivadas por defecto (conmutable), tamaño de fuente, Restablecer, Copiar y diagnósticos `@codemirror/lint`.
- Auto-guardado silencioso (`debounce` 800 ms) hacia IndexedDB (`idb`) + `POST /api/progress` con badge pasivo `● Sincronizado` / `Guardando...` (cero botones de guardado en dispositivo).
- Implementados `<MobileSymbolBar>` (`>= 44×44 px`) con `useVisualViewportInset` y `<ParsonsExercise>` operable por drag-and-drop, botones táctiles y teclado.
- `pnpm verify:checkpoint` en verde (typecheck, lint, validate:content, 11/11 tests, build Next.js 16).

## 2026-12-31 — H4 verificado

- Implementada interfaz `CodeExecutionProvider` con `PyodideWorkerRunner` (`public/pyodide-worker.js`, `stdin` precargable para `input()` sin COOP/COEP y timeout duro 10 s) y `OnlineCompilerProvider` en `POST /api/execute` (auth + Zod + rate limit Upstash/memoria + degradación HTTP 503 amigable).
- Implementado traductor determinista `src/lib/errors/translator.ts` con 48 reglas verificadas para Python 3.14, Java 25 y C# 14 inyectadas en `@codemirror/lint` y tarjetas pedagógicas con enlace directo al glosario.
- Migración idempotente `supabase/migrations/0003_exercises_submissions.sql` con RLS bloqueando `is_hidden = true` para `anon`/`authenticated`.
- Implementado calificador seguro `POST /api/submit` con lectura de pruebas ocultas solo en servidor (`SUPABASE_SECRET_KEY`), motor antitrampas (`cheat_detected` para `no_report` y `sys.exit`/`System.exit`/`Environment.Exit`), compuerta PRIMM Predict → Run y actualización automática de progreso.
- `pnpm verify:checkpoint` en verde (typecheck, lint, validate:content, 15/15 tests, build Next.js 16).

## 2026-12-31 — H5 verificado

- Migración idempotente `supabase/migrations/0004_credentials_privacy.sql` (`badge_templates`, `revocation_lists`, `issued_credentials`, RPC pública `get_public_credential`) y consolidación total en `supabase/APPLY_ALL_IDEMPOTENT.sql`.
- Implementados `GET /.well-known/did.json` (`did:web` + clave pública Ed25519), `GET /api/credentials/status-list/[id]`, emisor JSON-LD Open Badges 3.0 / W3C VC 2.0 con contextos offline (`credentials/v2` → `ob/v3p0`), `validFrom`, `identityHash` SHA-256 con sal, alineación DigComp 3.0 / CS2023 / SFIA 9 (`PROG` N2+) y firma `eddsa-rdfc-2022`.
- Implementados horneado PNG `iTXt` (`openbadgecredential`) en `GET /api/credentials/[code]/png`, certificado PDF con QR mediante `@react-pdf/renderer` (sin Puppeteer) en `GET /api/credentials/[code]/pdf` y enlace oficial para LinkedIn.
- Implementados `/certificados` (billetera con progreso y emisión), `/verify/[code]` (verificación pública criptográfica), `/perfil/privacidad`, `GET /api/privacy/export` y `POST /api/privacy/delete-account` con opción de revocación.
- Configurada PWA segura (`src/app/manifest.ts`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/sw.js` sin cachear respuestas privadas).
- `pnpm verify:checkpoint` en verde (typecheck, lint, validate:content, 19/19 tests, build Next.js 16).

## 2026-12-31 — H6 verificado

- Creado workflow CI `.github/workflows/ci.yml` (`pnpm verify:checkpoint` + Playwright E2E multi-dispositivo).
- Creada y ejecutada suite Playwright E2E real `e2e/codepro-audit.spec.ts` sobre servidor compilado (`pnpm build && pnpm start`) en `laptop-1280` (`1280×800`), `tablet-768` (`768×1024`), `mobile-375` (`375×812`) y `mobile-320` (`320×568`): 28/28 pruebas en verde (0 fallos, 0 omitidas).
- Detectado y corregido durante E2E móvil: desbordamiento en columnas de grid sin `min-w-0` dentro de `<ParsonsExercise>` y superposición del footer sticky sobre la barra inferior fija en pantallas `< 768px`.
- Verificados explícitamente los 7 requisitos obligatorios: Landing interactiva sin errores de consola, separación limpia `/registro` vs `/login`, sidebar bidireccional (`264px` ↔ `64px`, `Ctrl+B` y drawer móvil), ausencia total de `"Guardar progreso en este dispositivo"`, navegación secuencial de lecciones, CodeMirror 6 + Parsons + Glosario sin scroll horizontal en `320px`, y verificación OB 3.0 `/verify/[code]` + PDF con QR + prohibiciones técnicas.




