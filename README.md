# Wappy

Lightweight, open-source tech stack detector for the browser.

Click the toolbar icon to see:

- **Stack**: every detected technology with version, confidence, why it matched and its implied chain (WordPress -> PHP, MySQL).
- **Security**: an A+ to F grade for the page's security headers, plus headers that reveal server software.
- **Domains**: the first and third parties the page loads from, with the techs served by each.

Wappy only runs when you click it (`activeTab`), asks for no host permissions and bundles every icon, so no CDN learns which sites you inspect.

## Develop

A Bun workspaces monorepo: `apps/extension` is the extension (WXT + Preact), `apps/web` is the website (Astro). Run everything from the root.

```sh
bun install
bun run dev        # extension: WXT dev build with a throwaway Chrome profile
bun run dev:web    # website on localhost:4321
bun run dev:firefox  # extension in a throwaway Firefox profile (Firefox 140+)
bun run verify     # types, lint, format, tests for every app
bun run build && bun run size
bun run build:firefox  # Firefox build in apps/extension/.output/firefox-mv3
bun run tech-data  # rebuild apps/extension/public/tech from the pinned dataset commit
```

## License

GPL-3.0, as required by the [enthec/webappanalyzer](https://github.com/enthec/webappanalyzer) dataset.
