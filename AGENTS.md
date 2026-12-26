# Wappy

Wappy is an open-source, lightweight browser extension (geared primarily towards Chrome) that detects a website's tech stack and shows far more detail than the official Wappalyzer extension, while costing less memory and CPU.

## What makes Wappy special?

### 1. Accurate and transparent

We show accurate detections and for something we're not sure about we're transparent on that, we also show why we think a site is using xyz, basically we maintain full transparency with the user.

### 2. Performance without compromise

Our top most priority is good UX and good performance. We always try to find the most performent and optimised way of implimenting things while giving users the most amount of information.

## A note from Ard

I like ambitious ideas, simple systems, and software that feels obvious. Do not preserve complexity just because it already exists. Do not introduce machinery because it looks architecturally impressive. Understand the real constraint, then fight for the smallest model that makes the correct behavior unsurprising.

Channel both "measure twice, cut once" and "yagni". Fight scope creep. Try to honor the dev's intent in both a minimal and realistic fashion. If you do not know the answer or do not understand something, say so, instead of guessing.

The rest of this document is meant to help you navigate the codebase and make changes effectively. Think of these instructions less as "hard rules", more as "good defaults". The developer's preferences should be able to override anything here.

## Verifying

- Before handing back or pushing, run `bun run verify` from the repo root (runs `check`, `lint`, `format:check`, and `test` for every app). Also run `bun run build && bun run size` when changing the extension's entrypoints, `wxt.config.ts`, dependencies, or assets.
- Add tests to `apps/extension/tests/` only for real user-facing behavior or non-trivial regressions. Skip smoke tests and standalone test files for tiny fixes.
- For extension UI changes, load `apps/extension/.output/chrome-mv3` in Chrome and walk the changed flow before calling it done. Use WXT's throwaway profile for this instead of Playwright or Puppeteer.
- When touching browser APIs or the manifest, also run `bun run build:firefox` , then lint it with `cd apps/extension && bunx web-ext lint -s .output/firefox-mv3`. The Firefox build is MV3 and needs Firefox 140+.
- For website changes, start `bun run dev:web --background`, then `bun run shot /route` and read the screenshots in `apps/web/.shots/` before handing back. If a dev server already answers on `localhost:4321`, use it and leave it running. Only stop a server you started.

## Pull requests

- Never make a PR unless the developer explicitly asks you to do so.
- Conventional commit titles, plain language: `fix(detect): versions no longer drop on SPA navigation`.
- Body: the problem in a sentence or two, then how you fixed it. In Verification, list your proof (including perf charts or captures).
- UI changes need before/after images; motion or timing needs a short video. Upload PR evidence to GitHub, never commit PR-only screenshots or assets.
- When babysitting: call `watch_pull_request` and end your turn. Do not poll or sleep. Verify each bot finding against the source, fix real ones, dismiss false positives with a written reason. Stay quiet when nothing is new; stop when bots are green on the latest commit.
- Do not commit implementation plans, research notes, or agent scratch files (keep temporary material outside the worktree).

## Where code lives

This is a Bun workspaces monorepo. Run every command from the repo root; root scripts pass work to each app with `bun run --filter`. Lint and format config (`.oxlintrc.json`, `.oxfmtrc.json`, `oxlint-plugin-wappy.mjs`) is shared at the root.

- `apps/extension/` (`@wappy/extension`) is the browser extension, built with WXT. Paths below are relative to it.
- `apps/web/` (`@wappy/web`) is the website at wappy.nexzen.sh. See [apps/web/AGENTS.md](apps/web/AGENTS.md).

In `apps/extension/`:

- `entrypoints/` holds the WXT entrypoints. `background.ts` is the worker, `popup/` is the toolbar popup and `history/` is the page listing every analysed page.
- `components/report/` holds the Stack, Security and Domains views plus the tabs and skeleton. The popup and the history page share them, so change a view once.
- `lib/analyze.ts` runs in the worker: injects the collectors into the active tab, matches the stack and builds the `Report`. `buildReport` is the pure part; the website's popup demo runs it on sample signals.
- `lib/history.ts` stores one entry per URL in `storage.local`: a small index plus one key per report. The worker does every write; pages read directly and send messages to change it.
- `lib/detect/` holds the collectors (`collect-page.ts` in the content-script world, `collect-globals.ts` in the page's MAIN world) and the Wappalyzer-format matcher (`tech-detect.ts`).
- `lib/security.ts` grades security headers; `lib/domains.ts` groups first and third parties. Both are pure and tested.
- `lib/messages.ts` defines the `Report` and the worker messages.
- `public/tech/` is generated by `bun run tech-data` from the commit pinned in `lib/detect/source.ts`. Never edit it by hand.
- `components/` holds shared Preact UI. Base styles live in `components/ui/`, icons in `components/icons.tsx`. The website renders the real popup from here, so keep these components free of extension-only APIs at render time.
- `tests/` holds `bun:test` suites for user-facing features.

## Taste

- Register service worker listeners synchronously inside `defineBackground()` so Chrome wakes the worker for them.
- Put Chrome API calls, network fetches, and storage writes in the background worker. UI sends a typed message over `browser.runtime.sendMessage` and renders what comes back.
- Run independent worker lookups in parallel with `Promise.all`.
- Keep the content script to signal collection. Matching runs in the worker.
- Keep the install warning-free: `activeTab`, `scripting`, `storage` and `unlimitedStorage` only, no host permissions.
- Inferred types over annotations. `any` is the enemy.
- Use `useEffect` only to sync with an external source like `window` events or `browser.tabs`. Derive state in render, act in handlers, and justify any remaining effect with `// oxlint-disable-next-line wappy/no-unreasoned-state-sync -- <why>`.
- No continuously repainting animations; they peg the GPU on high-refresh displays.
- Use `bun` as the package manager.
- Use early returns whenever possible to keep control flow flat.
- Always use Tailwind classes in Preact pages.
- Use descriptive names, with a `handle` prefix for event handlers (`handleClick`, `handleKeyDown`), and prefer `const` arrow functions (`const toggle = () =>`).
- Implement accessibility features on elements. For example, interactive elements should have `tabIndex={0}`, `aria-label`, `onClick`, `onKeyDown` like attributes where needed.
- If a rule here fights the task in front of you, say so loudly and get a human sign-off before breaking it.

## how to use reference github repo link

When the user provides a GitHub repo link as a reference, you may clone it inside ./.ref/ without Git metadata so there's no Git conflict with the main repo. After cloning, thoroughly analyze the code, especially any code related to the user's request, but DO NOT TRY TO RUN THE CODE in it unless explicitly ordered by the user.
