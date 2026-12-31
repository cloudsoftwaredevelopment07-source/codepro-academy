# Checklist de despliegue — CodePro Academy

## Vercel

1. El proyecto debe usar `vercel.json` con `"framework": "nextjs"` para anular el preset Vite.
2. Variables públicas:
   - `NEXT_PUBLIC_SUPABASE_URL` o, si aún existe el preset antiguo, `VITE_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` o `NEXT_PUBLIC_SUPABASE_ANON_KEY` o `VITE_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` con la URL canónica, por ejemplo `https://tu-dominio.vercel.app`
3. Variables solo de servidor:
   - `SUPABASE_SECRET_KEY`
   - `ONLINECOMPILER_API_KEY`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `OB3_ISSUER_PRIVATE_KEY_ED25519`
   - `OB3_ISSUER_PUBLIC_KEY_ED25519`

## Supabase

1. Aplica `supabase/APPLY_ALL_IDEMPOTENT.sql` o las migraciones en orden.
2. Ejecuta `supabase/seed.sql`.
3. En Auth, habilita Email y Google. En Google, usa solo `openid email profile`.
4. Añade `https://tu-dominio/auth/callback` y, si usas previews, `https://*-tu-equipo.vercel.app/auth/callback` como URLs de redirección.
5. Paso único si aún no corriste el esquema: pega y ejecuta `supabase/APPLY_ALL_IDEMPOTENT.sql` en el SQL Editor de Supabase, luego `supabase/seed.sql`.

## Comprobación

- `GET /api/health` debe listar cada servicio como `configured` o `missing_env` sin mostrar secretos, e informar `supabaseUrlConfigured`, `profilesTableReady` y `curriculumTablesReady`.
- `pnpm verify:checkpoint` debe terminar en verde.
- La landing, `/aprender`, la lección del Módulo 0, privacidad y términos deben verse sin sesión.
- Tras Google o correo, `/auth/callback` debe volver al mismo host y abrir `/dashboard`.

## Estado de degradación

Si falta OnlineCompiler, Java y C# responden 503 amigable y Python sigue en Pyodide.
Si falta Upstash, el límite de tasa usa memoria del proceso.
Si falta la clave OB3, la emisión responde error controlado; en tests se usa una clave efímera.
