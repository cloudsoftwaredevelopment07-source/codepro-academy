#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const failures = [];

function fail(message) {
  failures.push(message);
  console.error(`✖ ${message}`);
}

function ok(message) {
  console.log(`✔ ${message}`);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (entry === "node_modules" || entry === ".next" || entry === ".git") continue;
      walk(full, acc);
    } else {
      acc.push(full);
    }
  }
  return acc;
}

function run(command, args, extraEnv = {}) {
  console.log(`\n→ ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
    shell: false,
  });
  if (result.status !== 0) {
    fail(`${command} ${args.join(" ")} salió con código ${result.status ?? "null"}`);
    return false;
  }
  ok(`${command} ${args.join(" ")}`);
  return true;
}

function checkProhibitions() {
  if (existsSync(join(root, "middleware.ts")) || existsSync(join(root, "src/middleware.ts"))) {
    fail("Existe middleware.ts; Next.js 16 exige src/proxy.ts");
  } else {
    ok("middleware.ts inexistente");
  }

  if (!existsSync(join(root, "src/proxy.ts"))) {
    fail("Falta src/proxy.ts");
  } else {
    const proxySource = readFileSync(join(root, "src/proxy.ts"), "utf8");
    if (!proxySource.includes("export async function proxy")) {
      fail("src/proxy.ts debe exportar export async function proxy");
    } else {
      ok("src/proxy.ts exporta proxy");
    }
  }

  const vercelConfig = readJson(join(root, "vercel.json"));
  if (vercelConfig.framework !== "nextjs") {
    fail('vercel.json debe declarar "framework": "nextjs"');
  } else {
    ok("vercel.json con framework nextjs");
  }

  const pkg = readJson(join(root, "package.json"));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const banned of [
    "monaco-editor",
    "@monaco-editor/react",
    "puppeteer",
    "puppeteer-core",
  ]) {
    if (deps[banned]) {
      fail(`Dependencia prohibida en package.json: ${banned}`);
    }
  }
  ok("package.json sin monaco ni puppeteer");

  const srcFiles = walk(join(root, "src")).filter((file) =>
    /\.(ts|tsx|js|jsx|mjs)$/.test(file),
  );
  const forbiddenUiPatterns = [
    /guardar progreso en este dispositivo/i,
    /conservar datos en este dispositivo/i,
    /guardar localmente/i,
  ];
  for (const file of srcFiles) {
    const text = readFileSync(file, "utf8");
    if (
      text.includes("NEXT_PUBLIC_SUPABASE_SECRET") ||
      text.includes("NEXT_PUBLIC_ONLINECOMPILER") ||
      text.includes("NEXT_PUBLIC_OB3_ISSUER_PRIVATE")
    ) {
      fail(`Secreto expuesto con NEXT_PUBLIC_ en ${file}`);
    }
    if (/:\s*any\b|as any\b|<any>/.test(text)) {
      fail(`Uso de any en ${file}`);
    }
    if (text.includes("@ts-ignore") || text.includes("@ts-nocheck")) {
      fail(`Directiva ts-ignore/ts-nocheck en ${file}`);
    }
    for (const pattern of forbiddenUiPatterns) {
      if (pattern.test(text)) {
        fail(`Texto prohibido de guardado local encontrado en ${file}`);
      }
    }
  }
  ok("src/ cumple prohibiciones de seguridad, tipado y UX");

  const nextConfig = readFileSync(join(root, "next.config.ts"), "utf8");
  if (/Cross-Origin-Opener-Policy|Cross-Origin-Embedder-Policy/.test(nextConfig)) {
    fail("next.config.ts no debe añadir COOP/COEP globales");
  } else {
    ok("sin COOP/COEP globales");
  }
}

function milestoneStatus(id) {
  const list = readJson(join(root, ".project-state/FEATURE_LIST.json"));
  return list.milestones.find((item) => item.id === id)?.status ?? "not_started";
}

function playwrightBrowsersAvailable() {
  const cache =
    process.env.PLAYWRIGHT_BROWSERS_PATH || join(process.env.HOME ?? "", ".cache/ms-playwright");
  if (existsSync(cache) && readdirSync(cache).some((name) => name.startsWith("chromium"))) {
    return true;
  }
  return existsSync("/usr/bin/google-chrome") || existsSync("/usr/local/bin/google-chrome");
}

function ensurePlaywright() {
  if (playwrightBrowsersAvailable()) return true;
  console.log("Instalando Chromium de Playwright…");
  const install = spawnSync("pnpm", ["exec", "playwright", "install", "chromium"], {
    cwd: root,
    stdio: "inherit",
  });
  return install.status === 0;
}

checkProhibitions();

run("pnpm", ["typecheck"]);
run("pnpm", ["lint"]);

if (existsSync(join(root, "scripts/validate-content.mjs"))) {
  const h2 = milestoneStatus("H2");
  if (h2 === "in_progress" || h2 === "verified") {
    run("pnpm", ["validate:content"]);
  }
}

if (existsSync(join(root, "tests"))) {
  const testFiles = walk(join(root, "tests")).filter((f) => /\.test\.tsx?$/.test(f));
  if (testFiles.length > 0) {
    run("pnpm", ["test"]);
  }
}

run("pnpm", ["build"]);

if (existsSync(join(root, "e2e"))) {
  const specs = walk(join(root, "e2e")).filter((f) => f.endsWith(".spec.ts"));
  if (specs.length > 0) {
    if (!ensurePlaywright()) {
      fail("No se pudieron instalar los navegadores de Playwright");
    } else {
      run("pnpm", ["exec", "playwright", "test"], {
        PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: "0",
      });
    }
  }
}

if (failures.length > 0) {
  console.error(`\nCheckpoint falló con ${failures.length} incumplimiento(s).`);
  process.exit(1);
}

console.log("\nCheckpoint en verde.");
