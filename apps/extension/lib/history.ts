/**
 * Scanned pages, one entry per URL, in `storage.local` (never synced).
 *
 * The list lives in one small index key so the history page can read it in
 * one go; each full report has its own key and is read only when opened.
 * The worker does every write; pages read directly and send messages.
 */
import { browser } from "wxt/browser";
import type { Report } from "./messages";
import type { SecurityReport } from "./security";

export const HISTORY_LIMIT = 500;
export const INDEX_KEY = "history:index";
export const KEEP_FOREVER_KEY = "history:keepForever";
const reportKey = (url: string) => `report:${url}`;

export type HistoryEntry = {
  url: string;
  analyzedAt: number;
  grade: SecurityReport["grade"];
  /** Every detected tech, for search. */
  techs: string[];
  /** Icon files of the first few techs, for the row. */
  icons: string[];
  thirdParties: number;
};

/** One entry per page: the hash never changes what was scanned. */
export const pageKey = (url: string) => url.split("#")[0] ?? url;

export const toEntry = (report: Report): HistoryEntry => ({
  url: pageKey(report.url),
  analyzedAt: report.analyzedAt,
  grade: report.security.grade,
  techs: report.techs.map((tech) => tech.name),
  // Distinct: WordPress and its editors share one logo.
  icons: [
    ...new Set(report.techs.map((tech) => tech.icon).filter(Boolean)),
  ].slice(0, 4),
  thirdParties: report.domains.thirdParties.length,
});

/**
 * Puts `entry` first, replacing an older scan of the same URL. Past the
 * limit (unless kept forever) the oldest drop off and are returned.
 */
export const upsertEntry = (
  index: HistoryEntry[],
  entry: HistoryEntry,
  keepForever: boolean,
  limit = HISTORY_LIMIT,
) => {
  const next = [entry, ...index.filter((item) => item.url !== entry.url)];
  if (keepForever || next.length <= limit) return { index: next, dropped: [] };
  return { index: next.slice(0, limit), dropped: next.slice(limit) };
};

/** Case-insensitive match on the URL and every tech name. */
export const matchesQuery = (entry: HistoryEntry, query: string) => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return (
    entry.url.toLowerCase().includes(needle) ||
    entry.techs.some((tech) => tech.toLowerCase().includes(needle))
  );
};

export const readIndex = async () =>
  ((await browser.storage.local.get(INDEX_KEY))[INDEX_KEY] ??
    []) as HistoryEntry[];

export const readKeepForever = async () =>
  ((await browser.storage.local.get(KEEP_FOREVER_KEY))[KEEP_FOREVER_KEY] ??
    false) as boolean;

export const readReport = async (url: string) =>
  ((await browser.storage.local.get(reportKey(url)))[reportKey(url)] ??
    null) as Report | null;

/** Every saved report, newest first, in one storage read. */
export const readAllReports = async () => {
  const keys = (await readIndex()).map((entry) => reportKey(entry.url));
  const stored = await browser.storage.local.get(keys);
  return keys.flatMap((key) => (stored[key] ? [stored[key] as Report] : []));
};

// Writes run one at a time so two scans can't overwrite each other's index.
let queue = Promise.resolve();
const serial = (task: () => Promise<void>) => {
  queue = queue.then(task, task);
  return queue;
};

export const saveReport = (report: Report) =>
  serial(async () => {
    const [index, keepForever] = await Promise.all([
      readIndex(),
      readKeepForever(),
    ]);
    const entry = toEntry(report);
    const next = upsertEntry(index, entry, keepForever);
    await browser.storage.local.set({
      [INDEX_KEY]: next.index,
      [reportKey(entry.url)]: { ...report, url: entry.url },
    });
    if (next.dropped.length > 0)
      await browser.storage.local.remove(
        next.dropped.map((item) => reportKey(item.url)),
      );
  });

export const deleteEntry = (url: string) =>
  serial(async () => {
    const index = await readIndex();
    await browser.storage.local.set({
      [INDEX_KEY]: index.filter((item) => item.url !== url),
    });
    await browser.storage.local.remove(reportKey(url));
  });

export const clearHistory = () =>
  serial(async () => {
    const index = await readIndex();
    await browser.storage.local.remove([
      INDEX_KEY,
      ...index.map((item) => reportKey(item.url)),
    ]);
  });

/** Turning "keep forever" off trims the list back to the limit right away. */
export const setKeepForever = (keepForever: boolean) =>
  serial(async () => {
    await browser.storage.local.set({ [KEEP_FOREVER_KEY]: keepForever });
    if (keepForever) return;
    const index = await readIndex();
    if (index.length <= HISTORY_LIMIT) return;
    await browser.storage.local.set({
      [INDEX_KEY]: index.slice(0, HISTORY_LIMIT),
    });
    await browser.storage.local.remove(
      index.slice(HISTORY_LIMIT).map((item) => reportKey(item.url)),
    );
  });
