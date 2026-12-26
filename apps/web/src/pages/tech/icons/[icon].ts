// Serves the tech icons the popup demo and the comparison show, at the same
// /tech/icons/ path the extension uses. Only those are built, not all 27 MB.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { APIRoute, GetStaticPaths } from "astro";
import { compareIcons } from "~/lib/data/techIcons";
import { demoReport } from "~/lib/demo/report";

export const getStaticPaths = (() =>
  [
    ...new Set([
      ...demoReport.techs.map((tech) => tech.icon).filter(Boolean),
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
