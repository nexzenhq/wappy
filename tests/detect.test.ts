/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import {
  matchTechnologies,
  parsePattern,
  resolveTechnologies,
  resolveVersion,
  type TechMeta,
  type TechPatterns,
  type TechSignals,
} from "../lib/detect/tech-detect";

const patterns = (await Bun.file(
  new URL("../public/tech/patterns.json", import.meta.url),
).json()) as Record<string, TechPatterns>;
const meta = (await Bun.file(
  new URL("../public/tech/meta.json", import.meta.url),
).json()) as TechMeta;

const detect = (signals: Partial<TechSignals>) =>
  resolveTechnologies(
    matchTechnologies(patterns, {
      url: "https://example.com/",
      html: "",
      css: "",
      scriptSrc: [],
      meta: {},
      headers: {},
      cookies: {},
      js: {},
      dom: {},
      ...signals,
    }),
    patterns,
    meta,
  );

describe("patterns", () => {
  test("reads version and confidence, caps unbounded quantifiers", () => {
    const pattern = parsePattern("a\\+b.+c\\;version:\\1\\;confidence:50");
    expect(pattern?.regex.source).toBe("a\\+b.{1,250}c");
    expect(pattern?.version).toBe("\\1");
    expect(pattern?.confidence).toBe(50);
  });

  test("fills version ternaries", () => {
    const match = /(\d+)?x/.exec("x");
    expect(match && resolveVersion("\\1?has:none", match)).toBe("none");
  });
});

describe("detection", () => {
  test("finds WordPress with its version, evidence and implied chain", () => {
    const techs = detect({ meta: { generator: ["WordPress 6.5.2"] } });
    const wordpress = techs.find((tech) => tech.name === "WordPress");
    expect(wordpress?.version).toBe("6.5.2");
    expect(wordpress?.evidence).toContain("meta generator");
    expect(wordpress?.implies).toContain("PHP");

    const php = techs.find((tech) => tech.name === "PHP");
    expect(php?.impliedBy).toEqual(["WordPress"]);
    expect(php?.icon).toMatch(/\.webp$/);
  });

  test("reads server headers", () => {
    const techs = detect({ headers: { server: "nginx/1.25.3" } });
    expect(techs.find((tech) => tech.name === "Nginx")?.version).toBe("1.25.3");
  });
});
