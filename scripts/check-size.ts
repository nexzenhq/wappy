import { Glob } from "bun";
import { statSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = ".output/chrome-mv3";
const KIB = 1024;

// Hard ceilings (KiB) for built JS entrypoints to catch accidental bloat.
const BUDGETS = [
  { label: "background.js", pattern: "background.js", maxKiB: 20 },
  { label: "popup chunk", pattern: "chunks/popup-*.js", maxKiB: 40 },
] as const;

let failed = false;

for (const { label, pattern, maxKiB } of BUDGETS) {
  const matches = [...new Glob(pattern).scanSync(OUT_DIR)];
  if (!matches.length) {
    console.error(
      `FAIL  ${label.padEnd(15)} missing (run bun run build first)`,
    );
    failed = true;
    continue;
  }

  const bytes = matches.reduce(
    (sum, file) => sum + statSync(join(OUT_DIR, file)).size,
    0,
  );
  const kib = bytes / KIB;
  const over = kib > maxKiB;
  if (over) failed = true;

  const status = over ? "OVER" : "OK  ";
  console.log(
    `${status}  ${label.padEnd(15)} ${kib.toFixed(1).padStart(6)} KiB / ${maxKiB} KiB`,
  );
}

if (failed) process.exit(1);
