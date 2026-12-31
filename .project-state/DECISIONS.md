# Decisiones de arquitectura

## 2026-12-31 — Next.js 16.5.3 con App Router y `src/`

Se inicializó con `create-next-app@16.5.3`. Se desactiva `cacheComponents` en esta academia autenticada para evitar shells estáticos que lean cookies de sesión de forma incorrecta; las páginas privadas son dinámicas y verifican usuario en servidor.

## 2026-12-31 — Puente de variables Vite → Next

`next.config.ts` copia `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` hacia `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` cuando estas últimas no existen. La app nunca lee el prefijo `VITE_`.

## 2026-12-31 — `user_progress` preexistente

La migración E1 crea `public.user_progress` si no existe y, si ya existe, añade columnas curriculares con `ADD COLUMN IF NOT EXISTS`, índice B-tree en `user_id` y políticas RLS idempotentes. No se borra la tabla manual del propietario.

## 2026-12-31 — Serwist sobre Turbopack

PWA con `@serwist/turbopack` y ruta `/serwist/sw.js`, compatible con el bundler por defecto de Next.js 16. El service worker no cachea respuestas autenticadas ni mutaciones.

## 2026-12-31 — Firma OB3

Se usa `jsonld-signatures` + `@digitalbazaar/eddsa-rdfc-2022-cryptosuite` para `eddsa-rdfc-2022` real, con contextos OB 3.0.3 y VC 2.0.

## 2026-12-31 — Modo demostración sin Supabase

Si faltan las variables públicas de Supabase, `requireUser` abre una sesión local de demostración para que el currículo, el laboratorio y Playwright sigan funcionando. Con Supabase configurado, las rutas privadas exigen sesión real.

## 2026-12-31 — Worker público de Pyodide

El worker TypeScript empaquetado por Next no cargaba en producción. Pyodide se sirve desde `public/pyodide-worker.js` como módulo, sin COOP/COEP.

## 2026-12-31 — Credencial demo verificable

Sin Supabase, `/verify/CP-DEMO-M0` firma y verifica una Open Badge 3.0 de demostración. Con `OB3_ISSUER_PRIVATE_KEY_ED25519` en producción se usa la clave real. La caché de verificación usa Upstash si existe; si no, memoria de 5 minutos.

## 2026-12-31 — Callback de auth en el mismo host de la petición

El intercambio PKCE escribe las cookies en la misma `NextResponse.redirect` y redirige al host reenviado (`x-forwarded-host`) para no perder la sesión al saltar entre el alias de Vercel y la URL de rama.

## 2026-12-31 — Catálogo explorable sin sesión

`/aprender` y las lecciones se pueden abrir en vista previa. El panel, el perfil, los certificados y `/admin` siguen exigiendo sesión. Si `public.profiles` aún no existe, el perfil se arma con `user_metadata`.

## 2026-12-31 — ESLint 9

`eslint-config-next@16.5.3` declara peers de ESLint 9. Se fija ESLint 9 para que `pnpm lint` sea ejecutable.
