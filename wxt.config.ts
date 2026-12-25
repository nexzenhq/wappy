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
    },
  }),
  manifest: {
    name: "Wappy",
    description: "Lightweight, open-source tech stack detector.",
    // Detect on click only: no host permissions, no install warning.
    permissions: ["activeTab", "scripting"],
  },
});
