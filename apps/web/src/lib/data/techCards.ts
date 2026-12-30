/**
 * What a comparison chip's card shows, built at build time. Descriptions and
 * categories come from the tech data the extension ships; evidence comes from
 * the exported scan of the same site, when the History demo has one.
 */
import type { TechMeta } from "@/lib/detect/tech-detect";
import { hostname } from "@/lib/url";
import meta from "@/public/tech/meta.json";
import { demoHistory } from "~/lib/demo/history";
import type { scans } from "~/lib/data/compare";

const { categories, technologies } = meta as TechMeta;

type Score = (typeof scans)[number]["wappy"][number]["score"];

const badge = (score: Score) => {
  if (typeof score !== "number")
    return { label: "Implied", className: "bg-white/8 text-white/70" };
  if (score >= 100)
    return {
      label: "Confident",
      className: "bg-emerald-400/15 text-emerald-300",
    };
  if (score >= 75)
    return {
      label: `Likely · ${score}%`,
      className: "bg-amber-300/15 text-amber-300",
    };
  return {
    label: `Possible · ${score}%`,
    className: "bg-rose-400/15 text-rose-300",
  };
};

export const techCard = ({
  site,
  name,
  score,
  by,
}: {
  site: string;
  name: string;
  score: Score;
  by: "Wappy" | "Wappalyzer";
}) => {
  const info = technologies[name];
  const scan = demoHistory.find((report) => hostname(report.url) === site);
  const detected = scan?.techs.find((tech) => tech.name === name);
  return {
    /** Unique per chip: links it to the <template> holding its card. */
    id: `card-${site}-${by}-${name}`.replaceAll(/\W+/g, "-"),
    badge: badge(score),
    categories: (info?.cats ?? []).flatMap((id) => categories[id]?.name ?? []),
    description: info?.description ?? "",
    website: info?.website ?? "",
    evidence: by === "Wappy" ? (detected?.evidence ?? []) : [],
    impliedBy: by === "Wappy" ? (detected?.impliedBy ?? []) : [],
    note:
      by === "Wappy"
        ? `Wappy found this on ${site}. Wappalyzer did not.`
        : `Wappalyzer found this on ${site}. Wappy did not.`,
  };
};
