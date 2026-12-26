import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";

// Version comes from package.json. Add icons as public/icon-<size>.png.
export default defineConfig({
  vite: () => ({
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "react-dom": "preact/compat",
        react: "preact/compat",
      },
      dedupe: ["preact"],
    },
    // Pre-bundle every Preact entry together; otherwise dev serves Base UI a
    // second copy of preact/hooks and its hooks crash (`reading '__H'`).
    optimizeDeps: {
      include: [
        "preact",
        "preact/hooks",
        "preact/compat",
        "preact/jsx-runtime",
      ],
    },
  }),
  manifest: ({ browser }) => ({
    name: "Wappy",
    description: "Lightweight, open-source tech stack detector.",
    // Detect on click only: no host permissions, no install warning.
    // unlimitedStorage (also warning-free) lets "keep forever" history grow.
    permissions: ["activeTab", "scripting", "storage", "unlimitedStorage"],
    // Firefox needs a stable ID for MV3 storage and AMO, 140+ for the
    // data collection declaration (Wappy sends nothing).
    ...(browser === "firefox" && {
      browser_specific_settings: {
        gecko: {
          id: "wappy@nexzen.sh",
          strict_min_version: "140.0",
          data_collection_permissions: { required: ["none"] },
        },
      },
    }),
  }),
});
