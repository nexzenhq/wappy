import { browser } from "wxt/browser";
import { analyzeTab } from "@/lib/analyze";
import {
  clearHistory,
  deleteEntry,
  saveReport,
  setKeepForever,
} from "@/lib/history";
import type { AnalyzeResult, Message, Report } from "@/lib/messages";

export default defineBackground(() => {
  /** The last report per tab, so reopening the popup is instant. */
  const reports = new Map<number, Report>();

  const analyze = async (tabId: number, fresh?: boolean) => {
    const tab = await browser.tabs.get(tabId).catch(() => null);
    const cached = reports.get(tabId);
    if (!fresh && cached && cached.url === tab?.url)
      return { ok: true, report: cached } satisfies AnalyzeResult;
    try {
      const report = await analyzeTab(tabId);
      reports.set(tabId, report);
      // History is a side effect: the popup shouldn't wait on the write.
      void saveReport(report).catch((error: unknown) =>
        console.error("Could not save to history.", error),
      );
      return { ok: true, report } satisfies AnalyzeResult;
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error &&
          /cannot be scripted|chrome:\/\//i.test(error.message)
            ? "Browser pages can't be inspected."
            : "Could not read this page.",
      } satisfies AnalyzeResult;
    }
  };

  const handle = (msg: Message): Promise<unknown> => {
    switch (msg.type) {
      case "analyze":
        return analyze(msg.tabId, msg.fresh);
      case "deleteHistory":
        return deleteEntry(msg.url);
      case "clearHistory":
        return clearHistory();
      case "setKeepForever":
        return setKeepForever(msg.keepForever);
    }
  };

  // Register listeners synchronously so Chrome wakes the worker for them.
  browser.runtime.onMessage.addListener((msg: Message, _sender, reply) => {
    void handle(msg).then(reply);
    return true;
  });
  browser.tabs.onRemoved.addListener((tabId) => reports.delete(tabId));
});
