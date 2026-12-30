import type { Report } from "./messages";

/** A report as people read it: ISO time, no internal icon file names. */
const readable = (report: Report) => ({
  ...report,
  analyzedAt: new Date(report.analyzedAt).toISOString(),
  techs: report.techs.map(({ icon: _icon, ...tech }) => tech),
});

/** A report as it appears in an exported file. */
export type ExportedReport = ReturnType<typeof readable>;

/** One report as pretty JSON, for the copy buttons. */
export const reportToJson = (report: Report) =>
  JSON.stringify(readable(report), null, 2);

/** Every saved report, newest first, as one pretty JSON document. */
export const historyToJson = (reports: Report[]) =>
  JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      count: reports.length,
      pages: reports.map(readable),
    },
    null,
    2,
  );

/** Saves every report as a JSON file. A blob link downloads without the `downloads` permission. */
export const downloadHistory = (reports: Report[]) => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([historyToJson(reports)], { type: "application/json" }),
  );
  link.download = `wappy-history-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
};
