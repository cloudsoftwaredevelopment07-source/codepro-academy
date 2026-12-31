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

