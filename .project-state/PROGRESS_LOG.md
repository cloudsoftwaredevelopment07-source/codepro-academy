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


