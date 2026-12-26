/**
 * Builds the stack-detection data from enthec/webappanalyzer (GPL-3.0, the
 * open fork of Wappalyzer's dataset), pinned to TECH_DATA_SHA.
 *
 * Writes to public/tech/:
 * - patterns.json: only the signals an extension can check cheaply.
 * - meta.json: names, categories, descriptions and icon file names.
 * - icons/*.webp: every referenced icon, shrunk to 32px (upstream is 66 MiB).
 *
 * Run with `bun run tech-data`.
 */
import { $ } from "bun";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { TECH_DATA_SHA } from "../lib/detect/source";

const OUT_DIR = fileURLToPath(new URL("../public/tech/", import.meta.url));
const ICON_SIZE = 32;
const SHARDS = ["_", ..."abcdefghijklmnopqrstuvwxyz"];

/** Signals we evaluate. dns, certIssuer, robots, probe, xhr, text and scripts need extra requests or are too costly. */
const PATTERN_KEYS = [
  "js",
  "dom",
  "meta",
  "scriptSrc",
  "html",
  "css",
  "url",
  "headers",
  "cookies",
  "implies",
  "requires",
  "requiresCategory",
  "excludes",
];

type UpstreamTech = Record<string, unknown> & {
  cats?: number[];
  description?: string;
  icon?: string;
  website?: string;
};

const pick = (source: UpstreamTech, keys: readonly string[]) =>
  Object.fromEntries(
    keys.filter((key) => source[key] !== undefined).map((k) => [k, source[k]]),
  );

/** A file-system-safe, stable name for an upstream icon file. */
const iconSlug = (icon: string) =>
  `${icon
    .replace(/\.[a-z]+$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}.webp`;

const shrinkIcon = async (source: string, target: string) => {
  try {
    await sharp(await readFile(source), { density: 300 })
      .resize(ICON_SIZE, ICON_SIZE, {
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .webp({ quality: 85 })
      .toFile(target);
    return true;
  } catch {
    return false;
  }
};

const main = async () => {
  const work = await mkdtemp(join(tmpdir(), "wappy-tech-"));
  try {
    const tarball = join(work, "src.tar.gz");
    const url = `https://codeload.github.com/enthec/webappanalyzer/tar.gz/${TECH_DATA_SHA}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
    await Bun.write(tarball, response);
    await $`tar -xzf ${tarball} -C ${work} --strip-components=1`.quiet();

    const readJson = async <T>(path: string) =>
      JSON.parse(await readFile(join(work, "src", path), "utf8")) as T;

    const shards = await Promise.all(
      SHARDS.map((shard) =>
        readJson<Record<string, UpstreamTech>>(`technologies/${shard}.json`),
      ),
    );
    const technologies: Record<string, UpstreamTech> = Object.assign(
      {},
      ...shards,
    );
    const categories =
      await readJson<Record<string, { name: string; priority: number }>>(
        "categories.json",
      );

    await rm(OUT_DIR, { recursive: true, force: true });
    await mkdir(join(OUT_DIR, "icons"), { recursive: true });

    const icons = new Map<string, string>();
    const taken = new Set<string>();
    for (const { icon } of Object.values(technologies)) {
      if (!icon || icons.has(icon)) continue;
      let slug = iconSlug(icon);
      // "a.svg" and "A.png" would share a slug: suffix the later one.
      for (let n = 2; taken.has(slug); n++)
        slug = iconSlug(icon).replace(".webp", `-${n}.webp`);
      taken.add(slug);
      icons.set(icon, slug);
    }
    const shrunk = new Set<string>();
    const queue = [...icons];
    await Promise.all(
      Array.from({ length: 16 }, async () => {
        for (let next = queue.pop(); next; next = queue.pop()) {
          const [icon, slug] = next;
          const source = join(work, "src/images/icons", icon);
          if (await shrinkIcon(source, join(OUT_DIR, "icons", slug)))
            shrunk.add(icon);
        }
      }),
    );

    const patterns: Record<string, Record<string, unknown>> = {};
    const meta: Record<string, Record<string, unknown>> = {};
    for (const [name, tech] of Object.entries(technologies)) {
      const techPatterns = pick(tech, PATTERN_KEYS);
      // Kept even without patterns of its own: another tech may imply it.
      if (Object.keys(techPatterns).length > 0) patterns[name] = techPatterns;
      meta[name] = {
        ...pick(tech, ["cats", "description", "website"]),
        ...(tech.icon && shrunk.has(tech.icon)
          ? { icon: icons.get(tech.icon) }
          : {}),
      };
    }

    await writeFile(join(OUT_DIR, "patterns.json"), JSON.stringify(patterns));
    await writeFile(
      join(OUT_DIR, "meta.json"),
      JSON.stringify({ categories, technologies: meta }),
    );
    console.log(
      `Wrote ${Object.keys(patterns).length} pattern sets, ${Object.keys(meta).length} techs and ${shrunk.size}/${icons.size} icons from ${TECH_DATA_SHA}.`,
    );
  } finally {
    await rm(work, { recursive: true, force: true });
  }
};

await main();
