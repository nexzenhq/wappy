import { useState } from "preact/hooks";
import { Card, cn, IconButton } from "@/components/ui";
import { ScrollArea } from "@/components/ui/scroll-area";
import { reportToJson } from "@/lib/export";
import type { Report } from "@/lib/messages";
import { DomainsView } from "./domains";
import { gradeTone, SecurityView } from "./security";
import { StackView } from "./stack";

export type PopupState =
  /** `url` is known as soon as the active tab is, before detection ends. */
  | { status: "loading"; url?: string }
  | { status: "error"; error: string }
  | { status: "ready"; report: Report };

type View = "stack" | "security" | "domains";

const hostname = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const RefreshIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M20 11a8 8 0 1 0-2.3 5.7" />
    <path d="M20 4v7h-7" />
  </svg>
);

/** A static placeholder block; no shimmer, to keep the GPU idle. */
const Bone = ({ className }: { className: string }) => (
  <span
    aria-hidden="true"
    className={cn("block rounded bg-cream/10", className)}
  />
);

/** Placeholder laid out like the Stack view, so results don't shift the popup. */
const StackSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Inspecting page"
    className="grid grid-cols-2 gap-x-3"
  >
    {[
      [3, 2, 2, 1],
      [1, 2, 3, 2],
    ].map((column, columnIndex) => (
      <div key={columnIndex}>
        {column.map((rows, group) => (
          <div key={group}>
            <div className="px-1 pt-2 pb-1">
              <Bone className="my-[3px] h-[9px] w-20" />
            </div>
            <Card>
              <ul className="py-1">
                {Array.from({ length: rows }, (_, row) => (
                  <li
                    key={row}
                    className="flex items-center gap-2 border-b border-cream/10 py-[5px] last:border-0"
                  >
                    <Bone className="size-[18px] rounded-md" />
                    <Bone
                      className={cn(
                        "h-3",
                        (columnIndex + group + row) % 2 ? "w-24" : "w-16",
                      )}
                    />
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        ))}
      </div>
    ))}
  </div>
);

const CopyIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="15"
    height="15"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
  </svg>
);

const CheckIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="15"
    height="15"
    fill="none"
    stroke="currentColor"
    stroke-width="2.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12.5 10 17 19 7" />
  </svg>
);

/** Copies the whole report as JSON; the icon shows a check briefly after. */
const CopyButton = ({ report }: { report: Report | null }) => {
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

const Tabs = ({
  report,
  view,
  onChange,
}: {
  /** Null while loading: the bar keeps its size, badges show placeholders. */
  report: Report | null;
  view: View;
  onChange: (view: View) => void;
}) => {
  const tabs: { id: View; label: string; badge?: string; tone?: string }[] = [
    {
      id: "stack",
      label: "Stack",
      badge: report ? String(report.techs.length) : undefined,
    },
    {
      id: "security",
      label: "Security",
      badge: report?.security.grade,
      tone: report ? gradeTone(report.security.grade) : undefined,
    },
    {
      id: "domains",
      label: "Domains",
      badge: report ? String(report.domains.thirdParties.length) : undefined,
    },
  ];
  return (
    <div
      role="tablist"
      aria-label="Report sections"
      className="flex gap-1 rounded-full bg-black/30 p-1"
    >
      {tabs.map(({ id, label, badge, tone }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={view === id}
          disabled={!report}
          onClick={() => onChange(id)}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-1 text-[11.5px] font-semibold transition hover:text-cream",
            view === id ? "bg-cream/12 text-cream" : "text-cream/65",
          )}
        >
          {label}
          {badge === undefined ? (
            <Bone className="h-2.5 w-3" />
          ) : (
            <span className={cn("text-[10.5px]", tone ?? "text-cream/45")}>
              {badge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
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
          <Tabs report={report} view={view} onChange={setView} />
        </div>
      )}
      <ScrollArea className="max-h-[490px]">
        <div className="px-3 pb-3">
          {state.status === "loading" && <StackSkeleton />}
          {state.status === "error" && <Message>{state.error}</Message>}
          {report && view === "stack" && <StackView techs={report.techs} />}
          {report && view === "security" && (
            <SecurityView
              security={report.security}
              headersRead={report.headersRead}
            />
          )}
          {report && view === "domains" && (
            <DomainsView domains={report.domains} />
          )}
        </div>
      </ScrollArea>
    </main>
  );
};
