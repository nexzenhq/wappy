/**
 * The pages the landing page's History demo lists: real scans exported from
 * the extension's History page (Export JSON). Exports drop icon file names, so
 * they come back from the same tech metadata the extension uses.
 */
import type { TechMeta } from "@/lib/detect/tech-detect";
import type { ExportedReport } from "@/lib/export";
import type { Report } from "@/lib/messages";
import meta from "@/public/tech/meta.json";
import exported from "./history.json";

const { technologies } = meta as TechMeta;

const toReport = (page: ExportedReport): Report => ({
  ...page,
  analyzedAt: Date.parse(page.analyzedAt),
  techs: page.techs.map((tech) => ({
    ...tech,
    icon: technologies[tech.name]?.icon ?? "",
  })),
});

// The file is the extension's own export, but TS infers JSON too narrowly to
// match its optional fields, so this is the one unchecked step.
const pages = exported.pages as unknown as ExportedReport[];

// Build-time only: the page passes these to the island as props.
export const demoHistory = pages.map(toReport);
