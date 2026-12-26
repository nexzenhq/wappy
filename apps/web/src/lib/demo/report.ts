/**
 * The report the landing page's popup demo shows. It runs the extension's own
 * pipeline (`buildReport`) at build time on signals a typical Next.js store on
 * Vercel would give, so the demo always matches what Wappy really detects.
 */
import { buildReport } from "@/lib/analyze";
import type { TechMeta, TechPatterns } from "@/lib/detect/tech-detect";
import meta from "@/public/tech/meta.json";
import patterns from "@/public/tech/patterns.json";

export const demoReport = buildReport(
  {
    // Build-time only: the JSON stays out of the client bundle.
    patterns: patterns as Record<string, TechPatterns>,
    meta: meta as TechMeta,
  },
  {
    url: "https://shop.example.com/",
    html: '<html><head><link rel="stylesheet" href="/_next/static/css/app.css"></head><body><div id="__next"></div><script id="__NEXT_DATA__" type="application/json">{}</script></body></html>',
    css: ".tw-ring{--tw-ring-color:#3b82f6}",
    scriptSrc: [
      "https://shop.example.com/_next/static/chunks/main-app.js",
      "https://shop.example.com/_next/static/chunks/webpack.js",
      "https://www.googletagmanager.com/gtag/js?id=G-DEMO",
      "https://js.stripe.com/v3/",
      "https://browser.sentry-cdn.com/8.30.0/bundle.min.js",
      "https://widget.intercom.io/widget/demo",
      "https://shop.example.com/_vercel/insights/script.js",
      "https://static.klaviyo.com/onsite/js/klaviyo.js",
    ],
    meta: {},
    cookies: {},
    headers: {
      server: "Vercel",
      "x-vercel-id": "iad1::demo",
      "x-powered-by": "Next.js",
      "strict-transport-security":
        "max-age=63072000; includeSubDomains; preload",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "strict-origin-when-cross-origin",
    },
    resources: [
      {
        url: "https://shop.example.com/_next/static/css/app.css",
        type: "link",
        bytes: 18_400,
      },
      {
        url: "https://shop.example.com/_next/static/chunks/main-app.js",
        type: "script",
        bytes: 92_300,
      },
      { url: "https://shop.example.com/api/cart", type: "fetch", bytes: 1_200 },
      {
        url: "https://images.example-cdn.com/hero.avif",
        type: "img",
        bytes: 148_000,
      },
      {
        url: "https://images.example-cdn.com/product-1.avif",
        type: "img",
        bytes: 64_000,
      },
      {
        url: "https://fonts.gstatic.com/s/inter/v13/inter.woff2",
        type: "css",
        bytes: 48_200,
      },
      {
        url: "https://www.googletagmanager.com/gtag/js?id=G-DEMO",
        type: "script",
        bytes: 103_000,
      },
      {
        url: "https://www.google-analytics.com/g/collect",
        type: "fetch",
        bytes: 0,
      },
      { url: "https://js.stripe.com/v3/", type: "script", bytes: 141_000 },
      {
        url: "https://m.stripe.network/inner.html",
        type: "iframe",
        bytes: 3_100,
      },
      {
        url: "https://widget.intercom.io/widget/demo",
        type: "script",
        bytes: 22_000,
      },
      {
        url: "https://static.klaviyo.com/onsite/js/klaviyo.js",
        type: "script",
        bytes: 36_500,
      },
    ],
  },
  {
    js: {
      __NEXT_DATA__: "",
      "next.version": "15.1.0",
      "React.version": "19.0.0",
      "Sentry.SDK_VERSION": "8.30.0",
      "Stripe.version": "3",
      Intercom: "",
      va: "",
    },
    dom: {},
  },
);
