/**
 * Reads the page's own JavaScript globals and element properties, which the
 * isolated world can't see (e.g. `window.__NEXT_DATA__`, React's fiber keys).
 * The background injects it with `world: "MAIN"`, so it runs next to the
 * page's code: it must stay self-contained, and the page can tamper with
 * what it returns, so the background treats the result as untrusted.
 */

export type DomQuery = {
  selector: string;
  attributes: string[];
  properties: string[];
  text: boolean;
};

export type DomResult = {
  /** Values per matched element, at most a few elements. */
  attributes: Record<string, string[]>;
  properties: Record<string, string[]>;
  text: string[];
};

export type GlobalsResult = {
  js: Record<string, string>;
  dom: Record<string, DomResult>;
};

export function collectPageGlobals(
  jsPaths: string[],
  domQueries: DomQuery[],
): GlobalsResult {
  const MAX_NODES = 5;
  const MAX_VALUE = 300;

  /** A primitive as text; an object or function only says it exists. */
  const describe = (value: unknown): string | null => {
    if (value === undefined || value === null) return null;
    if (typeof value === "string") return value.slice(0, MAX_VALUE);
    if (typeof value === "number" || typeof value === "boolean")
      return String(value);
    return "";
  };

  const js: Record<string, string> = {};
  for (const path of jsPaths) {
    try {
      let current: unknown = window;
      for (const key of path.split(".")) {
        if (current === null || current === undefined) break;
        current = (current as Record<string, unknown>)[key];
      }
      const described = describe(current);
      if (described !== null) js[path] = described;
    } catch {
      // A throwing getter means nothing to report.
    }
  }

  const dom: Record<string, DomResult> = {};
  for (const query of domQueries) {
    let nodes: Element[];
    try {
      nodes = Array.from(document.querySelectorAll(query.selector)).slice(
        0,
        MAX_NODES,
      );
    } catch {
      continue; // A selector this browser can't parse.
    }
    if (nodes.length === 0) continue;
    const result: DomResult = { attributes: {}, properties: {}, text: [] };
    for (const node of nodes) {
      for (const name of query.attributes) {
        const value = node.getAttribute(name);
        if (value !== null)
          (result.attributes[name] ??= []).push(value.slice(0, MAX_VALUE));
      }
      for (const name of query.properties) {
        try {
          const described = describe(
            (node as unknown as Record<string, unknown>)[name],
          );
          if (described !== null)
            (result.properties[name] ??= []).push(described);
        } catch {
          // Ignore throwing properties.
        }
      }
      if (query.text)
        result.text.push((node.textContent ?? "").slice(0, MAX_VALUE));
    }
    dom[query.selector] = result;
  }

  return { js, dom };
}
