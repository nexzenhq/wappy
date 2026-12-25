/** Grades a page's security headers, in the spirit of securityheaders.com. */

export type CheckStatus = "pass" | "warn" | "fail";

export type SecurityCheck = {
  label: string;
  status: CheckStatus;
  /** One line on what we found. */
  detail: string;
};

export type SecurityReport = {
  grade: "A+" | "A" | "B" | "C" | "D" | "F";
  checks: SecurityCheck[];
  /** Headers that reveal server software, e.g. `x-powered-by: PHP/8.1`. */
  leaks: { header: string; value: string }[];
};

const HALF_YEAR_SECONDS = 15_552_000;
const LEAK_HEADERS = [
  "x-powered-by",
  "x-aspnet-version",
  "x-aspnetmvc-version",
  "x-generator",
];

/** The source list of one CSP directive, or null when it's absent. */
const cspDirective = (csp: string, name: string) => {
  for (const part of csp.split(";")) {
    const [directive, ...sources] = part.trim().split(/\s+/);
    if (directive?.toLowerCase() === name) return sources;
  }
  return null;
};

const checkCsp = (headers: Record<string, string>, metaCsp?: string) => {
  const csp = headers["content-security-policy"] ?? metaCsp;
  if (!csp) {
    return headers["content-security-policy-report-only"]
      ? { status: "warn" as const, detail: "Report-only, not enforced" }
      : { status: "fail" as const, detail: "Missing" };
  }
  const scripts =
    cspDirective(csp, "script-src") ?? cspDirective(csp, "default-src") ?? [];
  const usesNonce = scripts.some((s) => /^'(nonce|sha\d+)-/.test(s));
  if (scripts.includes("'unsafe-inline'") && !usesNonce)
    return { status: "warn" as const, detail: "Allows unsafe-inline scripts" };
  if (scripts.includes("'unsafe-eval'"))
    return { status: "warn" as const, detail: "Allows unsafe-eval" };
  return {
    status: "pass" as const,
    detail: headers["content-security-policy"] ? "Enforced" : "Set by <meta>",
  };
};

export const gradeSecurity = (
  pageUrl: string,
  headers: Record<string, string>,
  metaCsp?: string,
): SecurityReport => {
  const https = pageUrl.startsWith("https:");
  const checks: SecurityCheck[] = [];
  const add = (label: string, status: CheckStatus, detail: string) =>
    checks.push({ label, status, detail });

  add("HTTPS", https ? "pass" : "fail", https ? "Encrypted" : "Plain HTTP");

  const hsts = headers["strict-transport-security"];
  const maxAge = Number(/max-age=(\d+)/i.exec(hsts ?? "")?.[1] ?? 0);
  if (!https) add("HSTS", "fail", "Needs HTTPS");
  else if (!hsts) add("HSTS", "fail", "Missing");
  else if (maxAge < HALF_YEAR_SECONDS)
    add("HSTS", "warn", `max-age under 180 days`);
  else add("HSTS", "pass", /preload/i.test(hsts) ? "Preloaded" : "Enforced");

  const csp = checkCsp(headers, metaCsp);
  add("Content-Security-Policy", csp.status, csp.detail);

  const frameOptions = headers["x-frame-options"]?.toUpperCase();
  const frameAncestors = cspDirective(
    headers["content-security-policy"] ?? "",
    "frame-ancestors",
  );
  if (frameAncestors) add("Clickjacking", "pass", "CSP frame-ancestors");
  else if (frameOptions === "DENY" || frameOptions === "SAMEORIGIN")
    add("Clickjacking", "pass", `X-Frame-Options ${frameOptions}`);
  else add("Clickjacking", "fail", "Page can be framed by any site");

  const nosniff = headers["x-content-type-options"]?.toLowerCase();
  add(
    "X-Content-Type-Options",
    nosniff === "nosniff" ? "pass" : "fail",
    nosniff === "nosniff" ? "nosniff" : "Missing",
  );

  const referrer = headers["referrer-policy"]?.toLowerCase();
  if (!referrer) add("Referrer-Policy", "warn", "Missing, browser default");
  else if (/unsafe-url|no-referrer-when-downgrade/.test(referrer))
    add("Referrer-Policy", "warn", `Leaky: ${referrer}`);
  else add("Referrer-Policy", "pass", referrer);

  const permissions = headers["permissions-policy"];
  add(
    "Permissions-Policy",
    permissions ? "pass" : "warn",
    permissions ? "Set" : "Missing",
  );

  const score =
    checks.reduce(
      (sum, { status }) =>
        sum + (status === "pass" ? 1 : status === "warn" ? 0.5 : 0),
      0,
    ) / checks.length;
  const grade =
    score === 1
      ? "A+"
      : score >= 0.85
        ? "A"
        : score >= 0.7
          ? "B"
          : score >= 0.55
            ? "C"
            : score >= 0.4
              ? "D"
              : "F";

  const leaks = LEAK_HEADERS.filter((header) => headers[header]).map(
    (header) => ({ header, value: headers[header] ?? "" }),
  );
  const server = headers["server"];
  if (server && /\d/.test(server))
    leaks.unshift({ header: "server", value: server });

  return { grade, checks, leaks };
};
