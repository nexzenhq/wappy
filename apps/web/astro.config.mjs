// @ts-check
import { fileURLToPath } from "node:url";
import { defineConfig, fontProviders } from "astro/config";
import preact from "@astrojs/preact";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://wappy.nexzen.sh",
  // The popup and History demos are iframes, not pages to index.
  integrations: [
    preact({ compat: true }),
    sitemap({
      filter: (url) => !new URL(url).pathname.startsWith("/demo"),
    }),
  ],
  // Every page keeps one URL with no trailing slash.
  trailingSlash: "never",
  // Pages build to privacy.html, which vercel.json serves at /privacy (cleanUrls).
  build: { format: "file" },
  vite: {
    plugins: [tailwindcss()],
    // Base UI must resolve React through Preact compat during prerendering too.
    ssr: { noExternal: [/^@base-ui\//] },
    optimizeDeps: {
      include: [
        "preact",
        "preact/hooks",
        "preact/compat",
        "preact/jsx-runtime",
      ],
    },
    resolve: {
      dedupe: ["preact"],
      alias: {
        "~": fileURLToPath(new URL("./src", import.meta.url)),
        // The extension imports its own files as "@/...". Matches tsconfig.json.
        "@": fileURLToPath(new URL("../extension", import.meta.url)),
      },
    },
  },
  // Managed via Astro's Fonts API (https://docs.astro.build/en/guides/fonts/)
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Sora",
      cssVariable: "--font-sora",
      weights: ["300 800"],
      fallbacks: ["sans-serif"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Bricolage Grotesque",
      cssVariable: "--font-bricolage",
      weights: ["200 800"],
      fallbacks: ["sans-serif"],
    },
  ],
});
