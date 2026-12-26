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
// A score is the confidence in percent. Wappy says "implied" when another match brought the tech in, as in its popup.
// Both tools found Cart Functionality on stripe.com and shopify.com. Wappalyzer's popup hides it, but it counts here.
export const scans = [
  {
    site: "nextjs.org",
    icon: nextjs,
    workerMs: 212.8,
    heapMB: 16.2,
    both: 9,
    wappy: [
      { name: "HSTS", score: 100 },
      { name: "Next.js App Router", score: 100 },
      { name: "RxJS", score: 100 },
      { name: "Tailwind CSS", score: 100 },
      { name: "Turbopack", score: 100 },
      { name: "Vercel", score: 100 },
      { name: "Webpack", score: "implied" },
    ],
    wappalyzer: [
      { name: "Leafly", score: 100 },
      { name: "Preact", score: 100 },
      { name: "React Aria", score: 100 },
    ],
  },
  {
    site: "linear.app",
    icon: linear,
    workerMs: 108.8,
    heapMB: 19.1,
    both: 14,
    wappy: [
      { name: "Chart.js", score: 50 },
      { name: "GitLab", score: 100 },
      { name: "HSTS", score: 100 },
      { name: "Intercom", score: 100 },
      { name: "Next.js", score: 100 },
      { name: "Next.js App Router", score: 100 },
      { name: "React", score: "implied" },
      { name: "Ruby", score: "implied" },
      { name: "Ruby on Rails", score: "implied" },
      { name: "Sanity.io", score: 100 },
      { name: "Vue.js", score: "implied" },
      { name: "Webpack", score: "implied" },
      { name: "Zendesk", score: 100 },
    ],
    wappalyzer: [
      { name: "Base UI", score: 100 },
      { name: "LinkedIn Insight Tag", score: 100 },
      { name: "Vinext", score: 100 },
    ],
  },
  {
    site: "stripe.com",
    icon: stripe,
    workerMs: 97.7,
    heapMB: 20.5,
    both: 7,
    wappy: [
      { name: "Amazon S3", score: 100 },
      { name: "Amazon Web Services", score: "implied" },
      { name: "HSTS", score: 100 },
    ],
    wappalyzer: [
      { name: "TanStack", score: 100 },
      { name: "TanStack Router", score: 100 },
      { name: "web-vitals", score: 100 },
    ],
  },
  {
    site: "shopify.com",
    icon: shopify,
    workerMs: 129.9,
    heapMB: 22.4,
    both: 7,
    wappy: [{ name: "HSTS", score: 100 }],
    wappalyzer: [],
  },
];
