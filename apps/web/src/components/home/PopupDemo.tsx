import { useState } from "preact/hooks";
import { Popup, type PopupState } from "@/entrypoints/popup/popup";
import type { Report } from "@/lib/messages";

const RESCAN_MS = 600;

/**
 * The extension's real popup on a sample report, hydrated in /demo. "Scan
 * again" replays the loading state; "History" is swallowed, since it opens an
 * extension page that does not exist here.
 */
export const PopupDemo = ({ report }: { report: Report }) => {
  const [state, setState] = useState<PopupState>({ status: "ready", report });

  const handleRescan = () => {
    setState({ status: "loading", url: report.url });
    setTimeout(() => setState({ status: "ready", report }), RESCAN_MS);
  };

  const handleClickCapture = (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return;
    if (!event.target.closest('[aria-label="Open history"]')) return;
    event.stopPropagation();
  };

  return (
    <div onClickCapture={handleClickCapture}>
      <Popup state={state} onRescan={handleRescan} />
    </div>
  );
};
