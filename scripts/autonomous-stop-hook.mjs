#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const FOLLOWUP =
  "Continúa inmediatamente con el Protocolo de Relevo en AGENTS.md: ejecuta pnpm verify:checkpoint y completa el siguiente hito pendiente en .project-state/FEATURE_LIST.json sin pedir confirmación.";

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function loadFeatureList() {
  const path = resolve(process.cwd(), ".project-state/FEATURE_LIST.json");
  return JSON.parse(readFileSync(path, "utf8"));
}

function shouldContinue(featureList) {
  const milestones = Array.isArray(featureList?.milestones)
    ? featureList.milestones
    : [];
  if (milestones.length === 0) {
    return false;
  }
  const pending = milestones.filter((milestone) => milestone.status !== "verified");
  if (pending.length === 0) {
    return false;
  }
  const blocked = pending.some(
    (milestone) => Number(milestone.consecutiveFailures ?? 0) >= 3,
  );
  return !blocked;
}

async function main() {
  await readStdin();
  try {
    const featureList = loadFeatureList();
    if (shouldContinue(featureList)) {
      process.stdout.write(JSON.stringify({ followup_message: FOLLOWUP }));
      return;
    }
    process.stdout.write(JSON.stringify({}));
  } catch {
    process.stdout.write(JSON.stringify({ followup_message: FOLLOWUP }));
  }
}

await main();
