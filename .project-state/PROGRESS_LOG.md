# Bitácora de progreso — CodePro Academy

## 2026-12-31 — Sesión inicializadora

- Repositorio de partida: commit inicial con README y `.gitignore`. Sin `package.json` previo.
- Caso A del protocolo: se crea gobernanza (`AGENTS.md`, reglas Cursor, contrato, hitos, hooks, checkpoint).
- Rama de trabajo: `cursor/codepro-academy-platform-d241`.
- Hito E1 marcado `in_progress`.

## 2026-12-31 — E1 a E9

- E1: Next.js 16, `src/proxy.ts`, auth correo/Google, layout mobile-first, migración profiles/user_progress.
- E2: currículo M0–M7, 15 lecciones, 30 términos, dashboard, aprender, glosario y popover.
- E3: CodeMirror 6, barra de símbolos, Parsons, IndexedDB, visualViewport.
- E4: Pyodide worker, OnlineCompiler, `/api/execute`, 45 reglas de traducción.
- E5: ejercicios ocultos, `/api/submit`, antitrampas, flujo PRIMM.
- E6: OB3 Ed25519, PNG iTXt, PDF con QR, LinkedIn, `/verify/[code]`.
- E7: PWA Serwist, cola offline idempotente, panel `/admin`, contenido piloto completo.
- E8: privacidad Ley 787/GDPR/COPPA, headers, workflows CI/migraciones/respaldos.
- E9: Playwright 320/375/768/1280, README y checklist de despliegue.
- `pnpm verify:checkpoint` queda como puerta final de esta sesión.

## 2026-12-31 — Corrección CI

- El job `verify` falló porque `pnpm/action-setup` recibía `version: 10` y `package.json` ya declara `packageManager: pnpm@10.33.4`.
- Se eliminó la versión duplicada del workflow para que CI use la versión fijada en el repositorio.
- El segundo run falló en `tsc` porque `LayoutProps` solo existe tras generar `.next/types`. El layout ahora tipa `children` con `ReactNode` y `pnpm typecheck` ejecuta `next typegen` antes de `tsc`.

## 2026-12-31 — Auditoría E1 y cierre de huecos E2–E9

- Fase 0: `src/proxy.ts`, `vercel.json`, puente VITE, hooks y checkpoint en verde. Playwright 320/375: `/`, `/login`, `/privacidad`, `/terminos` y `/api/health` sin 500 ni scroll horizontal.
- E2: popover de glosario responsive, persistencia `/api/progress` y `seed.sql` completo.
- E3: Parsons operable por teclado; preferencias de ligaduras y contraste.
- E4: worker público `/pyodide-worker.js` y traducción pedagógica en consola.
- E6: `/verify/[code]` verifica firma Ed25519, caché de 5 minutos y credencial demo.
- E7: cola offline al abrir y en `window.online`, más `navigator.storage.persist()`.
- E9: viewport 375×812 y recorrido con traducción de error.

## 2026-12-31 — Reparación de autenticación y acceso al catálogo

- El callback PKCE escribía cookies en una respuesta y redirigía con otra; además `getURL()` podía mandar el retorno a `*.git-main-*.vercel.app`.
- `src/proxy.ts` usaba solo `getClaims()` y bloqueaba `/aprender`.
- `/login` no mostraba `?error=`. El registro no distinguía `session === null`.
- El catálogo, el glosario y el Módulo 0 quedan explorables; el progreso se sincroniza si hay sesión.
- `GET /api/health` informa flags booleanos y el estado de tablas.
- `pnpm verify:checkpoint` volvió a quedar en verde.
