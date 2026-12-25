import { useState } from "preact/hooks";
import { browser } from "wxt/browser";
import { CopyButton } from "@/components/copy-button";
import { HistoryIcon, RefreshIcon } from "@/components/icons";
import {
  ReportBody,
  ReportTabs,
  StackSkeleton,
  type View,
} from "@/components/report";
import { IconButton } from "@/components/ui";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Report } from "@/lib/messages";
import { hostname } from "@/lib/url";

export type PopupState =
  /** `url` is known as soon as the active tab is, before detection ends. */
  | { status: "loading"; url?: string }
  | { status: "error"; error: string }
  | { status: "ready"; report: Report };

/** Opens the history page in a tab, with this page selected when known. */
const handleOpenHistory = async (url: string) => {
  const page = browser.runtime.getURL("/history.html");
  await browser.tabs.create({
    url: url ? `${page}?url=${encodeURIComponent(url)}` : page,
  });
  window.close();
};

const Message = ({ children }: { children: string }) => (
  <p className="px-2 py-10 text-center text-cream/60">{children}</p>
);

export const Popup = ({
  state,
  onRescan,
}: {
  state: PopupState;
  onRescan: () => void;
}) => {
  const [view, setView] = useState<View>("stack");
  const report = state.status === "ready" ? state.report : null;
  const url = report?.url ?? (state.status === "loading" ? state.url : "");

  return (
    <main className="surface w-[420px]">
      <header className="flex items-center gap-2 px-4 pt-3.5 pb-2.5">
        <img src="/icon-48.png" width="20" height="20" alt="" />
        <h1 className="display-title text-[20px]">Wappy</h1>
        {url && (
          <span
            className="ml-1 truncate pt-0.5 text-[11.5px] text-cream/55"
            title={url}
          >
            {hostname(url)}
          </span>
        )}
        <div className="ml-auto flex">
          <IconButton
            aria-label="Open history"
            title="History"
            onClick={() => void handleOpenHistory(report?.url ?? "")}
          >
            <HistoryIcon />
          </IconButton>
          <CopyButton report={report} />
          <IconButton
            aria-label="Scan again"
            title="Scan again"
            disabled={state.status === "loading"}
            onClick={onRescan}
          >
            <RefreshIcon />
          </IconButton>
        </div>
      </header>
      {state.status !== "error" && (
        <div className="px-3 pb-2">
          <ReportTabs report={report} view={view} onChange={setView} />
        </div>
      )}
      <ScrollArea className="max-h-[490px]">
        <div className="px-3 pb-3">
          {state.status === "loading" && <StackSkeleton />}
          {state.status === "error" && <Message>{state.error}</Message>}
          {report && <ReportBody report={report} view={view} />}
        </div>
      </ScrollArea>
    </main>
  );
};
