/// <reference types="bun" />
import { expect, test } from "bun:test";
import { matchesQuery, upsertEntry, type HistoryEntry } from "../lib/history";

const entry = (url: string, analyzedAt = 0): HistoryEntry => ({
  url,
  analyzedAt,
  grade: "A",
  techs: ["Next.js", "Vercel"],
  icons: [],
  thirdParties: 0,
});

test("a rescan replaces the page's old entry and moves it to the top", () => {
  const index = [entry("https://a.com/"), entry("https://b.com/")];
  const { index: next } = upsertEntry(index, entry("https://b.com/", 9), false);
  expect(next.map((item) => item.url)).toEqual([
    "https://b.com/",
    "https://a.com/",
  ]);
  expect(next[0]?.analyzedAt).toBe(9);
});

test("past the limit the oldest drop off, unless kept forever", () => {
  const index = [entry("https://a.com/"), entry("https://b.com/")];
  const capped = upsertEntry(index, entry("https://c.com/"), false, 2);
  expect(capped.index.map((item) => item.url)).toEqual([
    "https://c.com/",
    "https://a.com/",
  ]);
  expect(capped.dropped.map((item) => item.url)).toEqual(["https://b.com/"]);

  const forever = upsertEntry(index, entry("https://c.com/"), true, 2);
  expect(forever.index).toHaveLength(3);
  expect(forever.dropped).toHaveLength(0);
});

test("search matches the URL or any tech, ignoring case", () => {
  const page = entry("https://shop.example.com/pricing");
  expect(matchesQuery(page, "PRICING")).toBe(true);
  expect(matchesQuery(page, "next")).toBe(true);
  expect(matchesQuery(page, "wordpress")).toBe(false);
  expect(matchesQuery(page, "  ")).toBe(true);
});
