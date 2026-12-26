import type {
  TSiteData,
  TtwitterMetaData,
  TMetadataIcons,
  TLink,
} from "~/types";

// Edit public/site.webmanifest to change the install name, icons and colours.
export const siteData: TSiteData = {
  name: "Wappy - See what any website is built with",
  shortName: "Wappy",
  publisher: "wappy.nexzen.sh",
  baseUrl: import.meta.env.SITE, // set in astro.config.mjs
  description:
    "Inspect a site’s tech stack, security headers and third-party requests. Wappy is a free, open-source browser extension that explains each match and runs only on click.",
  // regenerate with `bun run generate:og`
  ogImage: {
    src: "/ogImage.webp",
    alt: "The Wappy popup showing the tech stack of a website.",
    width: 2400,
    height: 1260,
  },
  metadata_color: {
    light: "#0a0a0a",
    dark: "#0a0a0a",
  },
  author: {
    name: "Ardzero",
    url: "https://ardzero.com",
  },
  keywords: [
    "Wappy",
    "Wappalyzer alternative",
    "tech stack detector",
    "browser extension",
    "Chrome extension",
    "security headers",
    "third-party scripts",
    "open source",
  ],
  robotsDefault: { index: true, follow: true },
};

// regenerate with `bun run generate:icons` from public/favicon.svg
export const icons: TMetadataIcons = {
  icon: [
    { url: "/favicon.svg", type: "image/svg+xml" },
    { url: "/favicons/favicon.ico", sizes: "any" },
    { url: "/favicons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    { url: "/favicons/favicon-48x48.png", sizes: "48x48", type: "image/png" },
  ],
  shortcut: "/favicons/favicon.ico",
  apple: [
    {
      url: "/favicons/apple-touch-icon.png",
      sizes: "180x180",
      type: "image/png",
    },
  ],
};

// Defaults; a route can override them.
export const twitterMetaData: TtwitterMetaData = {
  card: "summary_large_image",
  title: siteData.name,
  description: siteData.description,
  image: siteData.ogImage.src,
  creator: "@ardzero_",
};

export const REPO = "https://github.com/nexzenhq/wappy";

/** Where "Get Wappy" points. Swap for the Chrome Web Store listing once it is live. */
export const INSTALL_URL = `${REPO}#readme`;

export const navLinks: TLink[] = [
  { label: "Compare", href: "/#compare" },
  { label: "Privacy", href: "/privacy" },
];

export const footerLinks: { title: string; links: TLink[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Compare", href: "/#compare" },
      { label: "Get Wappy", href: "/#get" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Source code", href: REPO, external: true },
      { label: "Report a bug", href: `${REPO}/issues/new`, external: true },
    ],
  },
];
