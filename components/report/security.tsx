import { Card, Chip, cn, SectionLabel } from "@/components/ui";
import type { CheckStatus, SecurityReport } from "@/lib/security";

export const gradeTone = (grade: SecurityReport["grade"]) =>
  grade.startsWith("A")
    ? "text-good"
    : grade === "B" || grade === "C"
      ? "text-warn"
      : "text-bad";

const STATUS: Record<CheckStatus, { dot: string; label: string }> = {
  pass: { dot: "bg-good", label: "Pass" },
  warn: { dot: "bg-warn", label: "Warning" },
  fail: { dot: "bg-bad", label: "Fail" },
};

export const SecurityView = ({
  security,
  headersRead,
}: {
  security: SecurityReport;
  headersRead: boolean;
}) => {
  const passed = security.checks.filter((c) => c.status === "pass").length;
  return (
    <>
      <Card className="mt-3 flex items-center gap-4 py-3">
        <span
          className={cn(
            "text-[30px] leading-none font-bold",
            gradeTone(security.grade),
          )}
        >
          {security.grade}
        </span>
        <div>
          <p className="font-semibold tracking-tight">
            {passed} of {security.checks.length} checks pass
          </p>
          <p className="text-[11px] text-cream/55">
            {headersRead
              ? "From the page's response headers."
              : "Couldn't read headers; results may be off."}
          </p>
        </div>
      </Card>
      <SectionLabel>Headers</SectionLabel>
      <Card>
        <ul className="py-1">
          {security.checks.map((check) => (
            <li
              key={check.label}
              className="flex items-center gap-2.5 border-b border-cream/10 py-2 last:border-0"
            >
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  STATUS[check.status].dot,
                )}
              >
                <span className="sr-only">{STATUS[check.status].label}</span>
              </span>
              <span className="shrink-0 font-semibold tracking-tight">
                {check.label}
              </span>
              <span
                className="ml-auto truncate pl-2 text-right text-[11px] text-cream/55"
                title={check.detail}
              >
                {check.detail}
              </span>
            </li>
          ))}
        </ul>
      </Card>
      {security.leaks.length > 0 && (
        <>
          <SectionLabel>Reveals server software</SectionLabel>
          <Card>
            <ul className="py-1">
              {security.leaks.map(({ header, value }) => (
                <li
                  key={header}
                  className="flex items-center gap-2 border-b border-cream/10 py-2 last:border-0"
                >
                  <span className="font-mono text-[11px] text-cream/60">
                    {header}
                  </span>
                  <Chip className="ml-auto truncate font-mono" title={value}>
                    {value}
                  </Chip>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </>
  );
};
