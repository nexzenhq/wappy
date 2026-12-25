import { statSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = ".output/chrome-mv3";
const KIB = 1024;

// Hard ceilings (KiB) to catch accidental bloat. A page counts every script
// its HTML loads, shared chunks included, since that's what it parses.
const BUDGETS = [
  { label: "background.js", files: async () => ["background.js"], maxKiB: 20 },
  { label: "popup page", files: () => pageScripts("popup.html"), maxKiB: 60 },
  {
    label: "history page",
    files: () => pageScripts("history.html"),
    maxKiB: 75,
  },
] as const;

/** Every script a built page loads or preloads. */
async function pageScripts(page: string) {
  const html = await Bun.file(join(OUT_DIR, page)).text();
  return [...html.matchAll(/(?:src|href)="\/([^"]+\.js)"/g)].map(
    (match) => match[1] ?? "",
  );
}

let failed = false;

for (const { label, files, maxKiB } of BUDGETS) {
  const paths = await files().catch(() => []);
  if (!paths.length) {
    console.error(
      `FAIL  ${label.padEnd(15)} missing (run bun run build first)`,
    );
    failed = true;
    continue;
  }

  const bytes = paths.reduce(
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
