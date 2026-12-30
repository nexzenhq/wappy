import { render } from "preact";
import { browser } from "wxt/browser";
import "@/components/ui/theme.css";
import { downloadHistory } from "@/lib/export";
import {
  INDEX_KEY,
  KEEP_FOREVER_KEY,
  pageKey,
  readAllReports,
  readIndex,
  readKeepForever,
  readReport,
} from "@/lib/history";
import type { Message } from "@/lib/messages";
import { History, type HistoryActions } from "./history";

const root = document.getElementById("app");

// The open page lives here, not in a component, so every storage change
// re-reads its report and a rescan or delete never leaves a stale view.
const wanted = new URLSearchParams(location.search).get("url");
let selectedUrl = wanted ? pageKey(wanted) : null;
let latest = 0;

// Data lives here and re-renders the tree, so the page needs no effects.
// On first load a missing page falls back to the newest; later it clears.
const show = async (fallbackToNewest = false) => {
  const run = ++latest;
  const [entries, keepForever] = await Promise.all([
    readIndex(),
    readKeepForever(),
  ]);
  if (!entries.some((entry) => entry.url === selectedUrl))
    selectedUrl = fallbackToNewest ? (entries[0]?.url ?? null) : null;
  const url = selectedUrl;
  const report = url ? await readReport(url) : null;
  // A newer call owns the screen, e.g. the user picked another page meanwhile.
  if (run !== latest || !root) return;
  render(
    <History
      entries={entries}
      keepForever={keepForever}
      selected={url ? { url, report } : null}
      actions={actions}
    />,
    root,
  );
};

const send = (message: Message) => browser.runtime.sendMessage(message);

// The worker does every write; the storage listener below re-renders.
const actions: HistoryActions = {
  onSelect: (url) => {
    selectedUrl = url;
    void show();
  },
  onDelete: (url) => void send({ type: "deleteHistory", url }),
  onClear: () => void send({ type: "clearHistory" }),
  onExport: () => void readAllReports().then(downloadHistory),
  onKeepForever: (keepForever) =>
    void send({ type: "setKeepForever", keepForever }),
};

void show(true);

// New scans, deletes and the keep-forever switch show up live.
browser.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (INDEX_KEY in changes || KEEP_FOREVER_KEY in changes) void show();
});
