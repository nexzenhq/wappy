import { browser } from "wxt/browser";
import { analyzeTab } from "@/lib/analyze";
import type { AnalyzeResult, Message, Report } from "@/lib/messages";

export default defineBackground(() => {
  /** The last report per tab, so reopening the popup is instant. */
  const reports = new Map<number, Report>();

  const analyze = async ({ tabId, fresh }: Message): Promise<AnalyzeResult> => {
    const tab = await browser.tabs.get(tabId).catch(() => null);
    const cached = reports.get(tabId);
    if (!fresh && cached && cached.url === tab?.url)
      return { ok: true, report: cached };
    try {
      const report = await analyzeTab(tabId);
      reports.set(tabId, report);
      return { ok: true, report };
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error &&
          /cannot be scripted|chrome:\/\//i.test(error.message)
            ? "Browser pages can't be inspected."
            : "Could not read this page.",
      };
    }
  };

  // Register listeners synchronously so Chrome wakes the worker for them.
  browser.runtime.onMessage.addListener((msg: Message, _sender, reply) => {
    if (msg.type !== "analyze") return;
    void analyze(msg).then(reply);
    return true;
  });
  browser.tabs.onRemoved.addListener((tabId) => reports.delete(tabId));
});
