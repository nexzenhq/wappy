import { render } from "preact";
import { browser } from "wxt/browser";
import "@/components/ui/theme.css";
import type { AnalyzeResult } from "@/lib/messages";
import { Popup, type PopupState } from "./popup";

const root = document.getElementById("app");

// State lives here and re-renders the tree, so the popup needs no effects.
const show = (state: PopupState) => {
  if (root) render(<Popup state={state} onRescan={handleRescan} />, root);
};

const run = async (fresh: boolean) => {
  show({ status: "loading" });
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (tab?.id === undefined) {
    show({ status: "error", error: "No active tab." });
    return;
  }
  show({ status: "loading", url: tab.url });
  // Undefined or a rejection when the worker restarts mid-request (e.g. a reload).
  const result: AnalyzeResult | undefined = await browser.runtime
    .sendMessage({ type: "analyze", tabId: tab.id, fresh })
    .catch(() => undefined);
  if (!result) {
    show({ status: "error", error: "Couldn't reach Wappy. Try again." });
    return;
  }
  show(
    result.ok
      ? { status: "ready", report: result.report }
      : { status: "error", error: result.error },
  );
};

const handleRescan = () => void run(true);

void run(false);
