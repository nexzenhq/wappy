import { render } from "preact";
import { browser } from "wxt/browser";
import "@/components/ui/theme.css";
import {
  INDEX_KEY,
  KEEP_FOREVER_KEY,
  pageKey,
  readIndex,
  readKeepForever,
  readReport,
} from "@/lib/history";
import { History } from "./history";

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
      onSelect={handleSelect}
    />,
    root,
  );
};

const handleSelect = (url: string) => {
  selectedUrl = url;
  void show();
};

void show(true);

// New scans, deletes and the keep-forever switch show up live.
browser.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (INDEX_KEY in changes || KEEP_FOREVER_KEY in changes) void show();
});
