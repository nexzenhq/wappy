/// <reference types="bun" />
import { expect, test } from "bun:test";
import { gradeSecurity } from "../lib/security";

const strong = {
  "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
  "content-security-policy": "default-src 'self'; frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=()",
};

test("a fully hardened page gets A+", () => {
  expect(gradeSecurity("https://a.com/", strong).grade).toBe("A+");
});

test("a bare HTTP page fails and leaks are reported", () => {
  const report = gradeSecurity("http://a.com/", {
    server: "Apache/2.4.1",
    "x-powered-by": "PHP/8.1",
  });
  expect(report.grade).toBe("F");
  expect(report.leaks.map((leak) => leak.header)).toEqual([
    "server",
    "x-powered-by",
  ]);
});

test("unsafe-inline scripts without a nonce only warn", () => {
  const report = gradeSecurity("https://a.com/", {
    ...strong,
    "content-security-policy": "script-src 'self' 'unsafe-inline'",
  });
  const csp = report.checks.find((c) => c.label === "Content-Security-Policy");
  expect(csp?.status).toBe("warn");
});

test("a <meta> CSP counts", () => {
  const report = gradeSecurity("https://a.com/", {}, "default-src 'self'");
  const csp = report.checks.find((c) => c.label === "Content-Security-Policy");
  expect(csp?.status).toBe("pass");
});
