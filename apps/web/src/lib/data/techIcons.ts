import reactAria from "~/assets/compare/react-aria.webp";
import type { TechMeta } from "@/lib/detect/tech-detect";
import meta from "@/public/tech/meta.json";
import { scans } from "~/lib/data/compare";

const { technologies } = meta as TechMeta;

/** Technologies only Wappalyzer knows, or spells differently, mapped to an icon we ship. */
const ALIASES: Record<string, string> = {
  "LinkedIn Insight Tag": "linkedin.webp",
  "TanStack Router": "tanstack.webp",
  Vinext: "cloudflare.webp",
};

const iconFile = (name: string) => ALIASES[name] ?? technologies[name]?.icon;

/** The URL of a technology's icon, or undefined when it has none. */
export const techIconUrl = (name: string) => {
  if (name === "React Aria") return reactAria.src;
  const file = iconFile(name);
  return file ? `/tech/icons/${file}` : undefined;
};

/** Icon files the comparison needs, for the /tech/icons/ route to emit. */
export const compareIcons = scans
  .flatMap(({ wappy, wappalyzer }) => [
    ...wappy.map(({ name }) => name),
    ...wappalyzer,
  ])
  .flatMap((name) => iconFile(name) ?? []);
