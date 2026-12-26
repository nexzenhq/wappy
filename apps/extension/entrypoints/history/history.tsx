import { useState } from "preact/hooks";
import { browser } from "wxt/browser";
import { CopyButton } from "@/components/copy-button";
import { ExternalIcon, SearchIcon, TrashIcon } from "@/components/icons";
import {
  gradeTone,
  ReportBody,
  ReportTabs,
  StackSkeleton,
  type View,
} from "@/components/report";
import { cn, IconButton } from "@/components/ui";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import {
  HISTORY_LIMIT,
  matchesQuery,
  readAllReports,
  type HistoryEntry,
} from "@/lib/history";
import { historyToJson } from "@/lib/export";
import type { Message, Report } from "@/lib/messages";
import { formatAge, hostname, pagePath } from "@/lib/url";

export type Selected = { url: string; report: Report | null };

const send = (message: Message) => browser.runtime.sendMessage(message);

/** Up to three tech icons, overlapping like an avatar stack. */
const IconStack = ({ entry }: { entry: HistoryEntry }) => (
  <span aria-hidden="true" className="flex w-[46px] shrink-0">
    {entry.icons.length === 0 ? (
      <span className="flex size-[22px] items-center justify-center rounded-md bg-cream/12 text-[10px] font-bold text-cream/70">
        {hostname(entry.url).charAt(0).toUpperCase()}
      </span>
    ) : (
      entry.icons.slice(0, 3).map((icon, index) => (
        <span
          key={icon}
          className={cn(
            "flex size-[22px] items-center justify-center rounded-md bg-cream/90 p-[3px] ring-2 ring-[#151c36]",
            index > 0 && "-ml-2",
          )}
        >
          <img
            src={`/tech/icons/${icon}`}
            alt=""
            loading="lazy"
            className="size-full object-contain"
          />
        </span>
      ))
    )}
  </span>
);

const EntryRow = ({
  entry,
  selected,
  onSelect,
}: {
  entry: HistoryEntry;
  selected: boolean;
  onSelect: () => void;
}) => (
  <li>
    <button
      type="button"
      aria-current={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors",
        selected ? "bg-cream/10" : "hover:bg-cream/5",
      )}
    >
      <IconStack entry={entry} />
      <span className="min-w-0 flex-1">
        <span
          className="block truncate font-semibold tracking-tight"
          title={hostname(entry.url)}
        >
          {hostname(entry.url)}
        </span>
        <span
          className="block truncate text-[11px] text-cream/50"
          title={pagePath(entry.url)}
        >
          {pagePath(entry.url)}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-0.5">
        <span className="text-[10.5px] text-cream/45">
          {formatAge(entry.analyzedAt)}
        </span>
        <span className="text-[11px] text-cream/55">
          {entry.techs.length} techs ·{" "}
          <span className={cn("font-bold", gradeTone(entry.grade))}>
            {entry.grade}
          </span>
        </span>
      </span>
    </button>
  </li>
);

const Detail = ({
  selected,
  entry,
  onDelete,
}: {
  selected: Selected;
  entry: HistoryEntry | undefined;
  onDelete: () => void;
}) => {
  const [view, setView] = useState<View>("stack");
  const { report } = selected;
  return (
    <>
      <header className="flex items-start gap-3 px-1 pt-1 pb-3">
        <div className="min-w-0 flex-1">
          <h2
            className="truncate text-[17px] font-semibold tracking-tight"
            title={hostname(selected.url)}
          >
            {hostname(selected.url)}
          </h2>
          <p
            className="truncate text-[11.5px] text-cream/50"
            title={selected.url}
          >
            {entry && `Scanned ${formatAge(entry.analyzedAt)} · `}
            {selected.url}
          </p>
        </div>
        <div className="flex shrink-0">
          <a
            href={selected.url}
            target="_blank"
            rel="noreferrer"
            aria-label="Open page"
            title="Open page"
            className="inline-flex size-7 items-center justify-center rounded-full text-cream/80 transition hover:text-apricot"
          >
            <ExternalIcon />
          </a>
          <CopyButton report={report} />
          <IconButton
            aria-label="Delete from history"
            title="Delete from history"
            onClick={onDelete}
          >
            <TrashIcon />
          </IconButton>
        </div>
      </header>
      <ReportTabs report={report} view={view} onChange={setView} />
      <ScrollArea className="mt-2 max-h-[calc(100vh-170px)]">
        <div className="pb-6">
          {report ? (
            <ReportBody report={report} view={view} />
          ) : (
            <StackSkeleton />
          )}
        </div>
      </ScrollArea>
    </>
  );
};

export const History = ({
  entries,
  keepForever,
  selected,
  onSelect,
}: {
  entries: HistoryEntry[];
  keepForever: boolean;
  /** Owned by main.tsx, which re-reads the report on every storage change. */
  selected: Selected | null;
  onSelect: (url: string) => void;
}) => {
  const [query, setQuery] = useState("");
  const visible = entries.filter((entry) => matchesQuery(entry, query));
  const selectedEntry = entries.find((entry) => entry.url === selected?.url);

  const handleDelete = async (url: string) => {
    await send({ type: "deleteHistory", url });
  };

  const handleClear = async () => {
    if (!confirm(`Delete all ${entries.length} pages from history?`)) return;
    await send({ type: "clearHistory" });
  };

  // A blob link downloads without the `downloads` permission.
  const handleExport = async () => {
    const json = historyToJson(await readAllReports());
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([json], { type: "application/json" }),
    );
    link.download = `wappy-history-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const handleKeepForever = (value: boolean) =>
    void send({ type: "setKeepForever", keepForever: value });

  return (
    <div className="surface min-h-screen bg-fixed">
      <header className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-6 pt-5 pb-4">
        <div className="flex items-center gap-2">
          <img src="/icon-48.png" width="22" height="22" alt="" />
          <h1 className="display-title text-[22px]">Wappy</h1>
          <span className="pt-1 text-[12px] text-cream/55">History</span>
        </div>
        <div className="flex items-center justify-end gap-3">
          <div
            className="flex items-center gap-2 text-[11.5px] text-cream/65"
            title={`Off: only the newest ${HISTORY_LIMIT} pages are kept`}
          >
            <span aria-hidden="true">Keep forever</span>
            <Switch
              aria-label="Keep history forever"
              checked={keepForever}
              onCheckedChange={handleKeepForever}
            />
          </div>
          <button
            type="button"
            disabled={entries.length === 0}
            onClick={() => void handleExport()}
            className="rounded-full bg-cream/8 px-3 py-1 text-[11.5px] font-semibold text-cream/70 transition hover:bg-cream/12 hover:text-cream disabled:opacity-40"
          >
            Export JSON
          </button>
          <button
            type="button"
            disabled={entries.length === 0}
            onClick={() => void handleClear()}
            className="rounded-full bg-cream/8 px-3 py-1 text-[11.5px] font-semibold text-cream/70 transition hover:bg-cream/12 hover:text-cream disabled:opacity-40"
          >
            Clear all
          </button>
        </div>
      </header>

      {entries.length === 0 ? (
        <p className="mx-auto max-w-sm px-6 py-24 text-center text-cream/60">
          No pages analysed yet. Click Wappy on any site and it shows up here.
        </p>
      ) : (
        <main className="mx-auto grid max-w-[1120px] grid-cols-[minmax(0,360px)_minmax(0,1fr)] gap-6 px-6">
          {/* Search, count and list share one card, like a single sidebar. */}
          <section
            aria-label="Analysed pages"
            className="min-w-0 self-start rounded-xl bg-black/35 p-1.5"
          >
            <label className="flex h-8 w-full items-center gap-2 rounded-lg bg-black/30 px-2.5 text-cream/50 ring-1 ring-cream/8 transition focus-within:ring-cream/25">
              <SearchIcon />
              <input
                type="search"
                value={query}
                onInput={(event) => setQuery(event.currentTarget.value)}
                placeholder="Search pages or technologies"
                aria-label="Search pages or technologies"
                className="w-full bg-transparent text-[12px] text-cream outline-none placeholder:text-cream/40"
              />
            </label>
            <p className="px-2.5 pt-2.5 pb-1 text-[10px] font-semibold tracking-wide text-cream/50 uppercase">
              {visible.length === entries.length
                ? `${entries.length} pages`
                : `${visible.length} of ${entries.length} pages`}
              {!keepForever && ` · newest ${HISTORY_LIMIT} kept`}
            </p>
            <ScrollArea className="max-h-[calc(100vh-150px)]">
              {visible.length > 0 ? (
                <ul className="flex flex-col gap-0.5">
                  {visible.map((entry) => (
                    <EntryRow
                      key={entry.url}
                      entry={entry}
                      selected={entry.url === selected?.url}
                      onSelect={() => onSelect(entry.url)}
                    />
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-8 text-center text-cream/55">
                  Nothing matches “{query}”.
                </p>
              )}
            </ScrollArea>
          </section>
          <section aria-label="Page details" className="min-w-0 pt-2">
            {selected ? (
              <Detail
                key={selected.url}
                selected={selected}
                entry={selectedEntry}
                onDelete={() => void handleDelete(selected.url)}
              />
            ) : (
              <p className="py-24 text-center text-cream/55">
                Pick a page to see its stack.
              </p>
            )}
          </section>
        </main>
      )}
    </div>
  );
};
