// Serves the tech icons the popup demo shows, at the same /tech/icons/ path
// the extension uses. Only the demo report's icons are built, not all 27 MB.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { APIRoute, GetStaticPaths } from "astro";
import { demoReport } from "~/lib/demo/report";

export const getStaticPaths = (() =>
  [...new Set(demoReport.techs.map((tech) => tech.icon).filter(Boolean))].map(
    (icon) => ({ params: { icon } }),
  )) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) =>
  new Response(
    // Astro runs from apps/web, so the extension sits next to it.
    await readFile(
      join(process.cwd(), "../extension/public/tech/icons", params.icon ?? ""),
    ),
  );
