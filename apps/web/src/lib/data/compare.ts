import bbc from "~/assets/compare/favicons/bbc.webp";
import github from "~/assets/compare/favicons/github.webp";
import hackernews from "~/assets/compare/favicons/hackernews.webp";
import linear from "~/assets/compare/favicons/linear.webp";
import mdn from "~/assets/compare/favicons/mdn.webp";
import nextjs from "~/assets/compare/favicons/nextjs.webp";
import shopify from "~/assets/compare/favicons/shopify.webp";
import stripe from "~/assets/compare/favicons/stripe.webp";
import wikipedia from "~/assets/compare/favicons/wikipedia.webp";

// One DevTools session with both extensions enabled. Keep page CPU and worker CPU separate.
export const pageLoads = [
  { page: "Wikipedia", icon: wikipedia, wappy: 0, wappalyzer: 178.7 },
  { page: "GitHub Trending", icon: github, wappy: 0, wappalyzer: 125.2 },
  { page: "BBC News", icon: bbc, wappy: 0, wappalyzer: 100.1 },
  { page: "MDN", icon: mdn, wappy: 0, wappalyzer: 72.3 },
  { page: "Hacker News", icon: hackernews, wappy: 0, wappalyzer: 197.1 },
];

// Wappalyzer's worker heap before and after the five page loads above.
export const wappalyzerHeapMB = { start: 20.8, end: 46.2 };

// The two lists contain differences only. Add the overlap to get each extension's total.
export const scans = [
  {
    site: "nextjs.org",
    icon: nextjs,
    workerMs: 212.8,
    heapMB: 16.2,
    both: 9,
    wappy: [
      "HSTS",
      "Next.js App Router",
      "RxJS",
      "Tailwind CSS",
      "Turbopack",
      "Vercel",
      "Webpack",
    ],
    wappalyzer: ["Leafly", "Preact", "React Aria"],
  },
  {
    site: "linear.app",
    icon: linear,
    workerMs: 108.8,
    heapMB: 19.1,
    both: 14,
    wappy: [
      "Chart.js",
      "GitLab",
      "HSTS",
      "Intercom",
      "Next.js",
      "Next.js App Router",
      "React",
      "Ruby",
      "Ruby on Rails",
      "Sanity.io",
      "Vue.js",
      "Webpack",
      "Zendesk",
    ],
    wappalyzer: ["Base UI", "LinkedIn Insight Tag", "Vinext"],
  },
  {
    site: "stripe.com",
    icon: stripe,
    workerMs: 97.7,
    heapMB: 20.5,
    both: 6,
    wappy: ["Amazon S3", "Amazon Web Services", "Cart Functionality", "HSTS"],
    wappalyzer: ["TanStack", "TanStack Router", "web-vitals"],
  },
  {
    site: "shopify.com",
    icon: shopify,
    workerMs: 129.9,
    heapMB: 22.4,
    both: 6,
    wappy: ["Cart Functionality", "HSTS"],
    wappalyzer: [],
  },
];
