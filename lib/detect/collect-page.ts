/**
 * Reads a page's stack signals in the content-script world. The background
 * injects it with `scripting.executeScript`, so it must stay self-contained.
 *
 * Headers come from a same-origin refetch of the page: run from here, the
 * request is same-origin, so every header but Set-Cookie is readable without
 * host permissions. The body is never read.
 */

export type PageResource = {
  url: string;
  /** "script", "link", "img", "fetch", "xmlhttprequest", "css", ... */
  type: string;
  /** Bytes over the wire; 0 when cached or hidden by Timing-Allow-Origin. */
  bytes: number;
};

export type PageData = {
  url: string;
  html: string;
  css: string;
  scriptSrc: string[];
  meta: Record<string, string[]>;
  cookies: Record<string, string>;
  headers: Record<string, string>;
  resources: PageResource[];
};

export async function collectPageData(): Promise<PageData> {
  const MAX_HTML = 500_000;
  const MAX_CSS = 300_000;
  const HEADER_TIMEOUT_MS = 4000;

  const readHeaders = async () => {
    const headers: Record<string, string> = {};
    if (!/^https?:/.test(location.protocol)) return headers;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), HEADER_TIMEOUT_MS);
    try {
      const response = await fetch(location.href, {
        credentials: "omit",
        cache: "no-store",
        signal: controller.signal,
      });
      response.headers.forEach((value, name) => {
        headers[name.toLowerCase()] = value.slice(0, 1000);
      });
    } catch {
      // Blocked or slow: detect without headers.
    } finally {
      clearTimeout(timer);
      controller.abort();
    }
    return headers;
  };
  const headers = readHeaders();

  const sheetTexts: string[] = [];
  let cssLength = 0;
  for (const sheet of Array.from(document.styleSheets)) {
    if (cssLength > MAX_CSS) break;
    try {
      for (const rule of Array.from(sheet.cssRules)) {
        sheetTexts.push(rule.cssText);
        cssLength += rule.cssText.length;
        if (cssLength > MAX_CSS) break;
      }
    } catch {
      // Cross-origin sheets can't be read.
    }
  }

  const meta: Record<string, string[]> = {};
  for (const element of Array.from(document.querySelectorAll("meta"))) {
    const name = (
      element.getAttribute("name") ??
      element.getAttribute("property") ??
      element.getAttribute("http-equiv") ??
      ""
    ).toLowerCase();
    const content = element.getAttribute("content");
    if (!name || content === null) continue;
    (meta[name] ??= []).push(content.slice(0, 500));
  }

  const cookies: Record<string, string> = {};
  try {
    for (const pair of document.cookie.split(";")) {
      const [name, ...rest] = pair.split("=");
      if (name?.trim())
        cookies[name.trim().toLowerCase()] = rest
          .join("=")
          .trim()
          .slice(0, 200);
    }
  } catch {
    // Sandboxed frames can't read cookies.
  }

  const resources = performance
    .getEntriesByType("resource")
    .slice(0, 500)
    .map((entry) => {
      const timing = entry as PerformanceResourceTiming;
      return {
        url: timing.name.slice(0, 500),
        type: timing.initiatorType,
        bytes: timing.transferSize,
      };
    });

  return {
    url: location.href,
    html: document.documentElement.outerHTML.slice(0, MAX_HTML),
    css: sheetTexts.join("\n").slice(0, MAX_CSS),
    scriptSrc: Array.from(document.scripts)
      .map((script) => script.src)
      .filter(Boolean)
      .slice(0, 300),
    meta,
    cookies,
    headers: await headers,
    resources,
  };
}
