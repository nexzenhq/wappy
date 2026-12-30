// Serves the tech icons the popup and History demos and the comparison show, at the same
// /tech/icons/ path the extension uses. Only those are built, not all 27 MB.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { APIRoute, GetStaticPaths } from "astro";
import { compareIcons } from "~/lib/data/techIcons";
import { demoHistory } from "~/lib/demo/history";
import { demoReport } from "~/lib/demo/report";

export const getStaticPaths = (() =>
  [
    ...new Set([
      ...[demoReport, ...demoHistory]
        .flatMap((report) => report.techs.map((tech) => tech.icon))
        .filter(Boolean),
      ...compareIcons,
    ]),
  ].map((icon) => ({ params: { icon } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) =>
  new Response(
    // Astro runs from apps/web, so the extension sits next to it.
    await readFile(
      join(process.cwd(), "../extension/public/tech/icons", params.icon ?? ""),
    ),
  );
