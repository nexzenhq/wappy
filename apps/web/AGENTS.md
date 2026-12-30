# Wappy web

The static Astro site at wappy.nexzen.sh includes the landing page, interactive popup demo and extension privacy policy. See the root AGENTS.md for workspace conventions. Run commands from the repository root.

## How the site fits together

- `src/pages/index.astro` composes `Hero`, `Compare` and `Get` from `src/components/home/`. Navigation, metadata and the current install destination live in `src/lib/data/siteData.ts`. Update `INSTALL_URL` and the GitHub button copy when the Chrome Web Store listing is available.
- `src/pages/demo.astro` isolates the extension’s styles in an iframe. Its Preact island renders the real popup with a sample report from `src/lib/demo/report.ts`. `src/pages/demo/history.astro` does the same for the History page, on real scans exported from the extension into `src/lib/demo/history.json`. Run the shared detector at build time. Keep the rules, metadata and browser API calls out of the client bundle. The icon route emits only icons used in the report and the comparison.
- `~/` resolves to the website’s `src/`. `@/` resolves to `apps/extension/`. The extension’s postinstall script prepares the WXT public path types used by the web check.
- `src/lib/data/compare.ts` holds one measured session. Keep page-load CPU separate from worker CPU on a scan. Count shared matches once per tool and keep false positives visible. Counts alone do not establish accuracy.
- Keep `src/pages/privacy.astro` aligned with the extension’s permissions, collectors, header request and local history settings.

## Changes

- Use Tailwind classes and the existing design tokens. Keep shared styles in `src/styles/`. Astro handles the static site. Reserve Preact for the shared popup.
- The Astro client router keeps scripts alive across navigations. Set up page-specific behavior on `astro:page-load` and clean it up on `astro:before-swap`.
- Use `data-reveal` for entrance motion and `data-reveal-group` to stagger children. Respect reduced motion and avoid continuous repaints.
- Prefer static assets and build-time optimization. Store screenshots in `src/assets/` and render them with `astro:assets`. Keep each image under about 500 KB. Avoid hotlinks and runtime image proxies.
- Regenerate the favicon set from `public/favicon.svg` with `bun run --filter @wappy/web generate:icons`. With the site running, use `bun run --filter @wappy/web generate:og` to refresh the social preview after hero changes.

## Verify

- Run `bun run verify`. For site changes, run `bun run --filter @wappy/web build` and `bun run --filter @wappy/web check:unused`.
- Reuse an existing server on localhost:4321. Otherwise start one with `bun run dev:web --background`. Stop only a server you started with `bun run dev:web:stop`.
- Run `bun run shot / /privacy /demo` and inspect desktop and mobile captures in `apps/web/.shots/`. The script reports HTTP and browser errors. If Vite reports stale dependencies, restart your own server.
- For demo changes, exercise the tabs, a technology’s evidence, rescan and the History link. Check keyboard access and layout at 375px.
