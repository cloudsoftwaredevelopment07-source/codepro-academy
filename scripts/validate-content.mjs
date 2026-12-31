#!/usr/bin/env node
import { existsSync, mkdirSync, unlinkSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const contentEntry = path.join(root, "src/content/validate.ts");

if (!existsSync(contentEntry)) {
  console.log("validate:content — sin catálogo src/content todavía.");
  process.exit(0);
}

const esbuild = await import("esbuild");
const cacheDir = path.join(root, "node_modules/.cache");
mkdirSync(cacheDir, { recursive: true });
const tmpOut = path.join(cacheDir, `codepro-validate-${Date.now()}.mjs`);

try {
  await esbuild.build({
    entryPoints: [contentEntry],
    bundle: true,
    platform: "node",
    format: "esm",
    packages: "external",
    tsconfig: path.join(root, "tsconfig.json"),
    outfile: tmpOut,
    absWorkingDir: root,
  });

  const mod = await import(pathToFileURL(tmpOut).href);
  if (typeof mod.runContentValidation === "function") {
    mod.runContentValidation();
  }
} finally {
  if (existsSync(tmpOut)) {
    unlinkSync(tmpOut);
  }
}
