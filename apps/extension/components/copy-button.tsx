import { useState } from "preact/hooks";
import { CheckIcon, CopyIcon } from "@/components/icons";
import { IconButton } from "@/components/ui";
import { reportToJson } from "@/lib/export";
import type { Report } from "@/lib/messages";

/** Copies the whole report as JSON; the icon shows a check briefly after. */
export const CopyButton = ({ report }: { report: Report | null }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    if (!report) return;
    await navigator.clipboard.writeText(reportToJson(report));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <IconButton
      aria-label={copied ? "Copied" : "Copy report as JSON"}
      title={copied ? "Copied" : "Copy report as JSON"}
      disabled={!report}
      onClick={() => void handleCopy()}
    >
      {copied ? (
        <span className="text-good">
          <CheckIcon />
        </span>
      ) : (
        <CopyIcon />
      )}
    </IconButton>
  );
};
