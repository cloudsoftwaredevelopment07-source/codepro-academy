#!/usr/bin/env node
import { existsSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const contentEntry = path.join(root, "src/content/validate.ts");

if (!existsSync(contentEntry)) {
  console.log("validate:content — sin catálogo src/content todavía (se activará en H2).");
  process.exit(0);
}

const esbuild = await import("esbuild");
const built = await esbuild.build({
  entryPoints: [contentEntry],
  bundle: true,
  platform: "node",
  format: "esm",
  write: false,
  absWorkingDir: root,
});

const code = built.outputFiles[0].text;
const dataUrl = `data:text/javascript;base64,${Buffer.from(code, "utf8").toString("base64")}`;
const mod = await import(dataUrl);
if (typeof mod.runContentValidation === "function") {
  mod.runContentValidation();
}
