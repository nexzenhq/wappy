// One DevTools session with both extensions enabled. Keep page CPU and worker CPU separate.
export const pageLoads = [
  { page: "Wikipedia", wappy: 0, wappalyzer: 178.7 },
  { page: "GitHub Trending", wappy: 0, wappalyzer: 125.2 },
  { page: "BBC News", wappy: 0, wappalyzer: 100.1 },
  { page: "MDN", wappy: 0, wappalyzer: 72.3 },
  { page: "Hacker News", wappy: 0, wappalyzer: 197.1 },
];

export const wappalyzerHeapMB = 46.2;

// The two lists contain differences only. Add the overlap to get each extension's total.
export const scans = [
  {
    site: "nextjs.org",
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
    note: "Wappalyzer’s Leafly match looks like a false positive.",
  },
  {
    site: "linear.app",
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
    note: "Wappy may have mistaken Vinext for Next.js. GitLab, Zendesk, Ruby on Rails and Vue.js also look like false positives.",
  },
  {
    site: "stripe.com",
    workerMs: 97.7,
    heapMB: 20.5,
    both: 6,
    wappy: ["Amazon S3", "Amazon Web Services", "Cart Functionality", "HSTS"],
    wappalyzer: ["TanStack", "TanStack Router", "web-vitals"],
  },
  {
    site: "shopify.com",
    workerMs: 129.9,
    heapMB: 22.4,
    both: 6,
    wappy: ["Cart Functionality", "HSTS"],
    wappalyzer: [],
  },
];
