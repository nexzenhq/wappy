/**
 * Runs in the background worker: injects the collectors into the active tab,
 * matches the stack and builds the report the popup renders.
 */
import { browser, type PublicPath } from "wxt/browser";
import {
  collectPageGlobals,
  type DomQuery,
  type DomResult,
  type GlobalsResult,
} from "./detect/collect-globals";
import { collectPageData, type PageData } from "./detect/collect-page";
import {
  buildGlobalsQuery,
  matchTechnologies,
  resolveTechnologies,
  type DetectedTech,
  type TechMeta,
  type TechPatterns,
} from "./detect/tech-detect";
import { groupDomains } from "./domains";
import type { Report } from "./messages";
import { gradeSecurity } from "./security";

type TechData = {
  patterns: Record<string, TechPatterns>;
  meta: TechMeta;
  query: { jsPaths: string[]; domQueries: DomQuery[] };
};

let techData: Promise<TechData> | null = null;

const fetchJson = async <T>(path: PublicPath) =>
  (await fetch(browser.runtime.getURL(path))).json() as Promise<T>;

/** The data is ~2.4 MB: read it once per worker, only on first click. */
const loadTechData = () => {
  if (techData) return techData;
  const loading = (async (): Promise<TechData> => {
    const [patterns, meta] = await Promise.all([
      fetchJson<Record<string, TechPatterns>>("/tech/patterns.json"),
      fetchJson<TechMeta>("/tech/meta.json"),
    ]);
    return { patterns, meta, query: buildGlobalsQuery(patterns) };
  })();
  techData = loading;
  loading.catch(() => {
    if (techData === loading) techData = null;
  });
  return loading;
};

const asStringList = (value: unknown, max: number): string[] =>
  Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === "string")
        .slice(0, max)
        .map((item) => item.slice(0, 300))
    : [];

/**
 * The page-context result comes from code next to the page's own scripts,
 * which can tamper with it: keep only the keys asked for, as short strings.
 */
const sanitizeGlobals = (
  value: unknown,
  query: TechData["query"],
): GlobalsResult => {
  const result: GlobalsResult = { js: {}, dom: {} };
  if (!value || typeof value !== "object") return result;
  const { js, dom } = value as { js?: unknown; dom?: unknown };

  if (js && typeof js === "object") {
    const record = js as Record<string, unknown>;
    for (const path of query.jsPaths) {
      const item = record[path];
      if (typeof item === "string") result.js[path] = item.slice(0, 300);
    }
  }
  if (!dom || typeof dom !== "object") return result;
  const record = dom as Record<string, unknown>;
  for (const { selector, attributes, properties } of query.domQueries) {
    const item = record[selector];
    if (!item || typeof item !== "object") continue;
    const entry = item as Record<string, unknown>;
    const attributeValues = (entry.attributes ?? {}) as Record<string, unknown>;
    const propertyValues = (entry.properties ?? {}) as Record<string, unknown>;
    const clean: DomResult = {
      attributes: {},
      properties: {},
      text: asStringList(entry.text, 5),
    };
    for (const name of attributes) {
      const values = asStringList(attributeValues[name], 5);
      if (values.length > 0) clean.attributes[name] = values;
    }
    for (const name of properties) {
      const values = asStringList(propertyValues[name], 5);
      if (values.length > 0) clean.properties[name] = values;
    }
    result.dom[selector] = clean;
  }
  return result;
};

/** Hosts each tech was seen loading scripts from, read off its evidence. */
const techsByHost = (techs: DetectedTech[]) => {
  const map = new Map<string, string[]>();
  for (const tech of techs) {
    for (const evidence of tech.evidence) {
      const host = /^script ([^/]+)/.exec(evidence)?.[1];
      if (host) map.set(host, [...(map.get(host) ?? []), tech.name]);
    }
  }
  return map;
};

export const analyzeTab = async (tabId: number): Promise<Report> => {
  const target = { tabId };
  const data = await loadTechData();
  const [pageResults, globalsResults] = await Promise.all([
    browser.scripting.executeScript({ target, func: collectPageData }),
    // The page can block or break its own context; detect without globals.
    browser.scripting
      .executeScript({
        target,
        world: "MAIN",
        func: collectPageGlobals,
        args: [data.query.jsPaths, data.query.domQueries],
      })
      .catch(() => null),
  ]);
  const page = pageResults?.[0]?.result as PageData | undefined;
  if (!page || typeof page !== "object" || typeof page.url !== "string")
    throw new Error("Could not read this page.");

  const globals = sanitizeGlobals(globalsResults?.[0]?.result, data.query);
  return buildReport(data, page, globals);
};

/**
 * Turns collected signals into a report. Pure, so the website's popup demo
 * runs the same pipeline on sample signals.
 */
export const buildReport = (
  data: Pick<TechData, "patterns" | "meta">,
  page: PageData,
  globals: GlobalsResult,
): Report => {
  const hits = matchTechnologies(data.patterns, {
    ...page,
    js: globals.js,
    dom: globals.dom,
  });
  const techs = resolveTechnologies(hits, data.patterns, data.meta);

  return {
    url: page.url,
    analyzedAt: Date.now(),
    techs,
    security: gradeSecurity(
      page.url,
      page.headers,
      page.meta["content-security-policy"]?.[0],
    ),
    domains: groupDomains(
      page.url,
      page.resources,
      page.scriptSrc,
      techsByHost(techs),
    ),
    headersRead: Object.keys(page.headers).length > 0,
  };
};
