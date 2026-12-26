import { useState } from "preact/hooks";
import { Popup, type PopupState } from "@/entrypoints/popup/popup";
import type { Report } from "@/lib/messages";

const RESCAN_MS = 600;

// Replay the sample report and point the extension-only History action at the site preview.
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
    window.parent.location.href = "/#history";
  };

  return (
    <div onClickCapture={handleClickCapture}>
      <Popup state={state} onRescan={handleRescan} />
    </div>
  );
};
