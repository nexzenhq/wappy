/**
 * Runs `update` in a view transition when the browser and user allow it.
 * The popup's tech rows and the website's comparison chips morph with it.
 */
export const morph = (update: () => void): Promise<void> => {
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    update();
    return Promise.resolve();
  }
  // Preact renders on a microtask; the timeout lets it commit first.
  return document.startViewTransition(async () => {
    update();
    await new Promise((resolve) => setTimeout(resolve));
  }).finished;
};
