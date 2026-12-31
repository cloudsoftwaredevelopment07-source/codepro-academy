# CodePro Academy

Academia interactiva en español para aprender programación desde cero hasta nivel intermedio-avanzado en **Python 3.14**, **Java 25 LTS** y **C# 14 (.NET 10 LTS)**.

## Arquitectura

- Next.js 16 App Router, React 19, TypeScript estricto y pnpm
- Tailwind CSS v4 y componentes accesibles
- Supabase Auth (correo y Google) con RLS
- CodeMirror 6, Pyodide en el navegador y OnlineCompiler.io para ejecución calificada
- Open Badges 3.0 firmadas con Ed25519, PDF con QR y verificación pública
- PWA con Serwist y cola offline para iOS Safari

## Desarrollo

```bash
pnpm install
pnpm dev
```

Copia `.env.example` a `.env.local` y completa las variables. El puente de `next.config.ts` también acepta `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

## Verificación

```bash
pnpm verify:checkpoint
```

Consulta `DEPLOYMENT_CHECKLIST.md` y `AGENTS.md` para el contrato técnico y el protocolo de relevo.
