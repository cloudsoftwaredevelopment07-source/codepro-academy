#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const file = join(process.cwd(), ".project-state/FEATURE_LIST.json");
if (!existsSync(file)) {
  process.exit(0);
}

try {
  const data = JSON.parse(readFileSync(file, "utf8"));
  const pending = (data.milestones ?? []).filter((m) => m.status !== "verified");
  if (pending.length === 0) {
    process.exit(0);
  }
  const next = pending[0];
  console.log(
    JSON.stringify({
      followup_message: `Continúa de forma autónoma con el hito ${next.id} (${next.title}) hasta completar H6 en verde.`,
    }),
  );
} catch {
  process.exit(0);
}
