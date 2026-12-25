# Wappy

Wappy is an open-source, lightweight browser extension (geared primarily towards Chrome) that detects a website's tech stack and shows far more detail than the official Wappalyzer extension, while costing less memory and CPU. Detection uses the [enthec/webappanalyzer](https://github.com/enthec/webappanalyzer) dataset (GPL-3.0).

## What makes Wappy special?

### 1. Open at the core

Wappy is truly open. We share our roadmap, how we think about things, and all our code.

### 2. Performance without compromise

Detect on click (`activeTab`), never on every page load. The content script only collects signals; matching runs in the service worker. Make sure all changes are considerate of performance impact.

## A note from Ard

I like ambitious ideas, simple systems, and software that feels obvious. Do not preserve complexity just because it already exists. Do not introduce machinery because it looks architecturally impressive. Understand the real constraint, then fight for the smallest model that makes the correct behavior unsurprising.

Channel both "measure twice, cut once" and "yagni". Fight scope creep. Try to honor the dev's intent in both a minimal and realistic fashion. If you do not know the answer or do not understand something, say so, instead of guessing.

The rest of this document is meant to help you navigate the codebase and make changes effectively. Think of these instructions less as "hard rules", more as "good defaults". The developer's preferences should be able to override anything here.

## Verifying

- Before handing back or pushing, run `bun run verify` (runs `check`, `lint`, `format:check`, and `test`). Also run `bun run build && bun run size` when changing entrypoints, `wxt.config.ts`, dependencies, or assets.
- Add tests to `tests/` only for real user-facing behavior or non-trivial regressions. Skip smoke tests and standalone test files for tiny fixes.
- For UI changes, load `.output/chrome-mv3` in Chrome and walk the changed flow before calling it done. Use WXT's throwaway profile for this instead of Playwright or Puppeteer.

## Pull requests

- Never make a PR unless the developer explicitly asks you to do so.
- Conventional commit titles, plain language: `fix(detect): versions no longer drop on SPA navigation`.
- Body: the problem in a sentence or two, then how you fixed it. In Verification, list your proof (including perf charts or captures).
- UI changes need before/after images; motion or timing needs a short video. Upload PR evidence to GitHub, never commit PR-only screenshots or assets.
- When babysitting: call `watch_pull_request` and end your turn. Do not poll or sleep. Verify each bot finding against the source, fix real ones, dismiss false positives with a written reason. Stay quiet when nothing is new; stop when bots are green on the latest commit.
- Do not commit implementation plans, research notes, or agent scratch files (keep temporary material outside the worktree).

## Where code lives

- `entrypoints/` holds the WXT entrypoints. `background.ts` is the worker and `popup/` is a Preact page.
- `components/` holds shared Preact UI. Base styles live in `components/ui/`.
- `tests/` holds `bun:test` suites for user-facing features.

## Taste

- Register service worker listeners synchronously inside `defineBackground()` so Chrome wakes the worker for them.
- Put Chrome API calls, network fetches, and storage writes in the background worker. UI sends a typed message over `browser.runtime.sendMessage` and renders what comes back.
- Run independent worker lookups in parallel with `Promise.all`.
- Inferred types over annotations. `any` is the enemy.
- Skip comments that restate the code. Write a short comment only for a Chrome quirk, timing constraint, or invariant the code cannot show.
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
