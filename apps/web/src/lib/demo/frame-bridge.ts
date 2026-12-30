/**
 * Makes a framed demo behave like part of the landing page around it.
 *
 * - Wheel: Lenis turns off iframe pointer events while it scrolls, because a
 *   frame swallows the wheel. That also ate clicks, so the demos opt back in
 *   (custom.css) and hand the page any wheel nothing inside can use.
 * - Outside presses: cards close on a press outside them, but a frame and
 *   its page never see each other's presses. Each one is copied across.
 */

/** True when `el` or an ancestor can still scroll in the wheel's direction. */
const canScroll = (el: Element | null, deltaY: number): boolean => {
  for (; el; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if (overflowY !== "auto" && overflowY !== "scroll") continue;
    const room =
      deltaY > 0
        ? el.scrollHeight - el.clientHeight - el.scrollTop
        : el.scrollTop;
    if (room > 1) return true;
  }
  return false;
};

export const bridgeFrame = () => {
  const frame = window.frameElement;
  const page = frame?.ownerDocument;
  const pageWindow = page?.defaultView;
  // Only inside the landing page.
  if (!frame || !page || !pageWindow) return;

  window.addEventListener(
    "wheel",
    (event) => {
      // Checked per wheel: the page may start Lenis after this frame loads,
      // and skips it for reduced motion, where native chaining scrolls instead.
      if (!page.documentElement.classList.contains("lenis")) return;
      if (event.ctrlKey || canScroll(event.target as Element, event.deltaY))
        return;
      event.preventDefault();
      // Lenis listens for wheel on the page's window, so a copy bubbling up
      // from the frame element scrolls the page as if the wheel were there.
      frame.dispatchEvent(
        new pageWindow.WheelEvent("wheel", {
          deltaX: event.deltaX,
          deltaY: event.deltaY,
          deltaMode: event.deltaMode,
          bubbles: true,
          cancelable: true,
        }),
      );
    },
    { passive: false },
  );

  // A real press in here reaches the page as a press on the frame element.
  // Copies are untrusted, so a press the page sent in is never sent back.
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isTrusted) return;
      frame.dispatchEvent(
        new pageWindow.PointerEvent("pointerdown", { bubbles: true }),
      );
    },
    true,
  );
  // A press anywhere else on the page, another demo included, reaches this
  // document's body: outside every card, so open ones close.
  const handlePagePointerDown = (event: PointerEvent) => {
    if (event.target === frame) return;
    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true }),
    );
  };
  page.addEventListener("pointerdown", handlePagePointerDown, true);
  // The page outlives this frame across client-side navigations.
  window.addEventListener("pagehide", () =>
    page.removeEventListener("pointerdown", handlePagePointerDown, true),
  );
};
