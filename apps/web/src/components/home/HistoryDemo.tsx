import { useState } from "preact/hooks";
import { History, type HistoryActions } from "@/entrypoints/history/history";
import { downloadHistory } from "@/lib/export";
import { toEntry } from "@/lib/history";
import type { Report } from "@/lib/messages";

// Shift the scans so the newest reads "just now", keeping the gaps between them.
const freshen = (reports: Report[]) => {
  const shift = Date.now() - Math.max(...reports.map((r) => r.analyzedAt));
  return reports.map((report) => ({
    ...report,
    analyzedAt: report.analyzedAt + shift,
  }));
};

// The real History page on sample scans. Every action edits local state, so a
// reload brings the sample back.
export const HistoryDemo = ({ reports: initial }: { reports: Report[] }) => {
  const [reports, setReports] = useState(() => freshen(initial));
  const [selectedUrl, setSelectedUrl] = useState<string | null>(
    initial[0]?.url ?? null,
  );
  const [keepForever, setKeepForever] = useState(false);

  const entries = reports.map(toEntry);
  const report = reports.find((item) => item.url === selectedUrl);

  const actions: HistoryActions = {
    onSelect: setSelectedUrl,
    onDelete: (url) => {
      setReports((list) => list.filter((item) => item.url !== url));
      setSelectedUrl(null);
    },
    onClear: () => {
      setReports([]);
      setSelectedUrl(null);
    },
    onExport: () => downloadHistory(reports),
    onKeepForever: setKeepForever,
  };

  return (
    <History
      entries={entries}
      keepForever={keepForever}
      selected={report ? { url: report.url, report } : null}
      actions={actions}
    />
  );
};
