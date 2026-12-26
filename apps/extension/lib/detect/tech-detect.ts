/**
 * Matches page signals against the webappanalyzer (Wappalyzer) patterns.
 *
 * Pattern strings follow Wappalyzer's format: a case-insensitive regex, then
 * optional `\;version:\1` and `\;confidence:50` parts. A version can use a
 * ternary, `\1?found:missing`. An empty pattern only checks existence.
 */
import type { DomQuery, DomResult } from "./collect-globals";

export type DetectedTech = {
  name: string;
  version: string;
  /** 0-100 */
  confidence: number;
  categories: string[];
  description: string;
  website: string;
  /** File name under public/tech/icons/, or "" when the tech has none. */
  icon: string;
  /** Why it was detected, e.g. "meta generator". */
  evidence: string[];
  /** Detected techs that implied this one, e.g. PHP <- WordPress. */
  impliedBy: string[];
  /** Detected techs this one implies. */
  implies: string[];
};

type PatternList = string | string[];

type DomSpec = {
  exists?: string;
  text?: string;
  attributes?: Record<string, string>;
  properties?: Record<string, string>;
};

export type TechPatterns = {
  js?: Record<string, string>;
  dom?: PatternList | Record<string, DomSpec>;
  meta?: Record<string, PatternList>;
  scriptSrc?: PatternList;
  html?: PatternList;
  css?: PatternList;
  url?: PatternList;
  headers?: Record<string, string>;
  cookies?: Record<string, string>;
  implies?: PatternList;
  requires?: PatternList;
  requiresCategory?: number | number[];
  excludes?: PatternList;
};

export type TechMeta = {
  categories: Record<string, { name: string; priority: number }>;
  technologies: Record<
    string,
    { cats?: number[]; description?: string; icon?: string; website?: string }
  >;
};

export type TechSignals = {
  url: string;
  html: string;
  css: string;
  scriptSrc: string[];
  meta: Record<string, string[]>;
  headers: Record<string, string>;
  cookies: Record<string, string>;
  js: Record<string, string>;
  dom: Record<string, DomResult>;
};

type ParsedPattern = { regex: RegExp; version: string; confidence: number };

type Hit = {
  confidence: number;
  version: string;
  evidence: Set<string>;
  impliedBy: Set<string>;
};

/** Detections below this confidence are dropped. */
export const MIN_CONFIDENCE = 50;

const toList = <T>(value: T | T[] | undefined): T[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

const patternCache = new Map<string, ParsedPattern | null>();

/**
 * Like Wappalyzer, unbounded quantifiers are capped at 250 repeats so a
 * pattern can't backtrack for seconds over a large page.
 */
const boundQuantifiers = (source: string) =>
  source
    .replace(/\\\+/g, "__escapedPlus__")
    .replace(/\\\*/g, "__escapedStar__")
    .replace(/\+/g, "{1,250}")
    .replace(/\*/g, "{0,250}")
    .replace(/__escapedPlus__/g, "\\+")
    .replace(/__escapedStar__/g, "\\*");

export const parsePattern = (raw: string): ParsedPattern | null => {
  const cached = patternCache.get(raw);
  if (cached !== undefined) return cached;

  const [source = "", ...attributes] = raw.split("\\;");
  let version = "";
  let confidence = 100;
  for (const attribute of attributes) {
    const separator = attribute.indexOf(":");
    if (separator === -1) continue;
    const key = attribute.slice(0, separator);
    const value = attribute.slice(separator + 1);
    if (key === "version") version = value;
    if (key === "confidence") confidence = Number(value) || 0;
  }

  let parsed: ParsedPattern | null = null;
  try {
    parsed = {
      regex: new RegExp(boundQuantifiers(source), "i"),
      version,
      confidence,
    };
  } catch {
    // A pattern this engine can't compile is skipped.
  }
  patternCache.set(raw, parsed);
  return parsed;
};

/** Fills `\1`-style groups into a version template, including `\1?a:b`. */
export const resolveVersion = (
  template: string,
  match: RegExpExecArray,
): string => {
  if (!template) return "";
  let resolved = template;
  match.forEach((group, index) => {
    const ternary = new RegExp(`\\\\${index}\\?([^:]+):(.*)$`).exec(resolved);
    if (ternary) {
      resolved = resolved.replace(
        ternary[0],
        (group ? ternary[1] : ternary[2]) ?? "",
      );
    }
    resolved = resolved.replace(new RegExp(`\\\\${index}`, "g"), group ?? "");
  });
  return resolved.trim();
};

const shorten = (value: string, max = 60) =>
  value.length > max ? `${value.slice(0, max - 1)}…` : value;

const describeScript = (src: string) => {
  try {
    const { hostname, pathname } = new URL(src);
    return shorten(`${hostname}${pathname}`);
  } catch {
    return shorten(src);
  }
};

/** What the page-context collector must read for these patterns. */
export const buildGlobalsQuery = (
  patterns: Record<string, TechPatterns>,
): { jsPaths: string[]; domQueries: DomQuery[] } => {
  const jsPaths = new Set<string>();
  const queries = new Map<string, DomQuery>();
  const getQuery = (selector: string) => {
    let query = queries.get(selector);
    if (!query) {
      query = { selector, attributes: [], properties: [], text: false };
      queries.set(selector, query);
    }
    return query;
  };

  for (const tech of Object.values(patterns)) {
    for (const path of Object.keys(tech.js ?? {})) jsPaths.add(path);
    const dom = tech.dom;
    if (dom === undefined) continue;
    if (typeof dom === "string" || Array.isArray(dom)) {
      for (const selector of toList(dom)) getQuery(selector);
      continue;
    }
    for (const [selector, spec] of Object.entries(dom)) {
      const query = getQuery(selector);
      for (const name of Object.keys(spec.attributes ?? {})) {
        if (!query.attributes.includes(name)) query.attributes.push(name);
      }
      for (const name of Object.keys(spec.properties ?? {})) {
        if (!query.properties.includes(name)) query.properties.push(name);
      }
      if (spec.text !== undefined) query.text = true;
    }
  }
  return { jsPaths: [...jsPaths], domQueries: [...queries.values()] };
};

/** Raw pattern matches per tech, before implies, requires and excludes. */
export const matchTechnologies = (
  patterns: Record<string, TechPatterns>,
  signals: TechSignals,
): Map<string, Hit> => {
  const hits = new Map<string, Hit>();

  for (const [name, tech] of Object.entries(patterns)) {
    const record = (
      pattern: ParsedPattern,
      match: RegExpExecArray,
      evidence: string,
    ) => {
      const hit = hits.get(name) ?? {
        confidence: 0,
        version: "",
        evidence: new Set<string>(),
        impliedBy: new Set<string>(),
      };
      hit.confidence = Math.min(100, hit.confidence + pattern.confidence);
      const version = resolveVersion(pattern.version, match);
      // The longest version is the most specific.
      if (version.length > hit.version.length) hit.version = version;
      hit.evidence.add(evidence);
      hits.set(name, hit);
    };

    /** Tests each pattern against each value; one match per pattern is enough. */
    const test = (
      rawPatterns: PatternList | undefined,
      values: readonly string[],
      evidence: (value: string) => string,
    ) => {
      for (const raw of toList(rawPatterns)) {
        const pattern = parsePattern(raw);
        if (!pattern) continue;
        for (const value of values) {
          const match = pattern.regex.exec(value);
          if (!match) continue;
          record(pattern, match, evidence(value));
          break;
        }
      }
    };

    test(tech.url, [signals.url], () => "URL");
    if (signals.html) test(tech.html, [signals.html], () => "HTML");
    if (signals.css) test(tech.css, [signals.css], () => "CSS");
    test(
      tech.scriptSrc,
      signals.scriptSrc,
      (src) => `script ${describeScript(src)}`,
    );
    for (const [key, rawPatterns] of Object.entries(tech.meta ?? {})) {
      const values = signals.meta[key.toLowerCase()];
      if (values) test(rawPatterns, values, () => `meta ${key}`);
    }
    for (const [key, rawPattern] of Object.entries(tech.headers ?? {})) {
      const value = signals.headers[key.toLowerCase()];
      if (value !== undefined) test(rawPattern, [value], () => `header ${key}`);
    }
    for (const [key, rawPattern] of Object.entries(tech.cookies ?? {})) {
      const value = signals.cookies[key.toLowerCase()];
      if (value !== undefined) test(rawPattern, [value], () => `cookie ${key}`);
    }
    for (const [path, rawPattern] of Object.entries(tech.js ?? {})) {
      const value = signals.js[path];
      if (value !== undefined)
        test(rawPattern, [value], () => `window.${path}`);
    }

    const dom = tech.dom;
    if (dom === undefined) continue;
    if (typeof dom === "string" || Array.isArray(dom)) {
      for (const selector of toList(dom)) {
        if (signals.dom[selector])
          test("", [""], () => `DOM ${shorten(selector)}`);
      }
      continue;
    }
    for (const [selector, spec] of Object.entries(dom)) {
      const result = signals.dom[selector];
      if (!result) continue;
      const evidence = () => `DOM ${shorten(selector)}`;
      if (spec.exists !== undefined) test(spec.exists, [""], evidence);
      if (spec.text !== undefined) test(spec.text, result.text, evidence);
      for (const [attribute, rawPattern] of Object.entries(
        spec.attributes ?? {},
      )) {
        const values = result.attributes[attribute];
        if (values) test(rawPattern, values, evidence);
      }
      for (const [property, rawPattern] of Object.entries(
        spec.properties ?? {},
      )) {
        const values = result.properties[property];
        if (values) test(rawPattern, values, evidence);
      }
    }
  }

  return hits;
};

const splitRelation = (raw: string) => {
  const [name = "", ...attributes] = raw.split("\\;");
  const confidence = attributes
    .map((attribute) => /^confidence:(\d+)/.exec(attribute)?.[1])
    .find(Boolean);
  return {
    name: name.trim(),
    confidence: confidence ? Number(confidence) : 100,
  };
};

/** Applies implies, excludes and requires, then attaches the hover-card metadata. */
export const resolveTechnologies = (
  hits: Map<string, Hit>,
  patterns: Record<string, TechPatterns>,
  meta: TechMeta,
): DetectedTech[] => {
  const detected = new Map(hits);

  // Implied techs can imply more: repeat until nothing new is added.
  let changed = true;
  while (changed) {
    changed = false;
    // oxlint-disable-next-line unicorn/no-useless-spread -- Snapshot: techs added below wait for the next pass.
    for (const [name, hit] of [...detected]) {
      for (const raw of toList(patterns[name]?.implies)) {
        const implied = splitRelation(raw);
        if (!implied.name || implied.name === name) continue;
        const existing = detected.get(implied.name);
        if (existing) {
          existing.impliedBy.add(name);
          continue;
        }
        detected.set(implied.name, {
          confidence: Math.min(hit.confidence, implied.confidence),
          version: "",
          evidence: new Set(),
          impliedBy: new Set([name]),
        });
        changed = true;
      }
    }
  }

  // oxlint-disable-next-line unicorn/no-useless-spread -- Snapshot: excluded techs still apply their own excludes.
  for (const name of [...detected.keys()]) {
    for (const raw of toList(patterns[name]?.excludes)) {
      detected.delete(splitRelation(raw).name);
    }
  }

  const categoriesOf = (name: string) => meta.technologies[name]?.cats ?? [];

  // Removing one tech can break another's requirement: repeat until stable.
  changed = true;
  while (changed) {
    changed = false;
    for (const name of detected.keys()) {
      const tech = patterns[name];
      const missingTech = toList(tech?.requires).some(
        (raw) => !detected.has(splitRelation(raw).name),
      );
      const requiredCategories = toList(tech?.requiresCategory);
      const missingCategory =
        requiredCategories.length > 0 &&
        ![...detected.keys()].some(
          (other) =>
            other !== name &&
            categoriesOf(other).some((id) => requiredCategories.includes(id)),
        );
      if (missingTech || missingCategory) {
        detected.delete(name);
        changed = true;
      }
    }
  }

  const priorityOf = (name: string) =>
    Math.min(
      99,
      ...categoriesOf(name).map(
        (id) => meta.categories[String(id)]?.priority ?? 99,
      ),
    );

  const kept = [...detected].filter(
    ([, hit]) => hit.confidence >= MIN_CONFIDENCE,
  );
  const keptNames = new Set(kept.map(([name]) => name));
  const implies = new Map<string, string[]>();
  for (const [name, hit] of kept) {
    for (const parent of hit.impliedBy) {
      if (keptNames.has(parent))
        implies.set(parent, [...(implies.get(parent) ?? []), name]);
    }
  }

  return kept
    .map(([name, hit]): DetectedTech => {
      const info = meta.technologies[name] ?? {};
      return {
        name,
        version: hit.version,
        confidence: hit.confidence,
        categories: categoriesOf(name)
          .map((id) => meta.categories[String(id)]?.name)
          .filter((category): category is string => Boolean(category)),
        description: info.description ?? "",
        website: info.website ?? "",
        icon: info.icon ?? "",
        evidence: [...hit.evidence].slice(0, 6),
        impliedBy: [...hit.impliedBy].filter((parent) => keptNames.has(parent)),
        implies: implies.get(name) ?? [],
      };
    })
    .sort(
      (a, b) =>
        priorityOf(a.name) - priorityOf(b.name) ||
        b.confidence - a.confidence ||
        a.name.localeCompare(b.name),
    );
};
