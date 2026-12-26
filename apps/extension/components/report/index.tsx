/** The report UI shared by the popup and the history page. */
import { Card, cn } from "@/components/ui";
import type { Report } from "@/lib/messages";
import { DomainsView } from "./domains";
import { gradeTone, SecurityView } from "./security";
import { StackView } from "./stack";

export { gradeTone };

export type View = "stack" | "security" | "domains";

/** A static placeholder block; no shimmer, to keep the GPU idle. */
export const Bone = ({ className }: { className: string }) => (
  <span
    aria-hidden="true"
    className={cn("block rounded bg-cream/10", className)}
  />
);

/** Placeholder laid out like the Stack view, so results don't shift it. */
export const StackSkeleton = () => (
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

export const ReportTabs = ({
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
      className="relative flex gap-1 rounded-full bg-black/30 p-1"
    >
      {/* One highlight that glides behind the selected tab, like cutsy's sidebar.
          Tabs are equal width with a 4px gap, so each step is its own width + 4px. */}
      <span
        aria-hidden="true"
        style={{
          width: `calc((100% - 8px - ${tabs.length - 1} * 4px) / ${tabs.length})`,
          translate: `calc(${tabs.findIndex((tab) => tab.id === view)} * (100% + 4px)) 0`,
        }}
        className="absolute inset-y-1 left-1 rounded-full bg-cream/12 transition-[translate] duration-400 ease-glide motion-reduce:transition-none"
      />
      {tabs.map(({ id, label, badge, tone }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={view === id}
          disabled={!report}
          onClick={() => onChange(id)}
          className={cn(
            "relative flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-1 text-[11.5px] font-semibold transition-colors duration-300 hover:text-cream",
            view === id ? "text-cream" : "text-cream/65",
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

/** The selected tab's content. */
export const ReportBody = ({
  report,
  view,
}: {
  report: Report;
  view: View;
}) => {
  if (view === "security")
    return (
      <SecurityView
        security={report.security}
        headersRead={report.headersRead}
      />
    );
  if (view === "domains") return <DomainsView domains={report.domains} />;
  return <StackView techs={report.techs} />;
};
