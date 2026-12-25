import type { Report } from "./messages";

/** A report as people read it: ISO time, no internal icon file names. */
const readable = (report: Report) => ({
  ...report,
  analyzedAt: new Date(report.analyzedAt).toISOString(),
  techs: report.techs.map(({ icon: _icon, ...tech }) => tech),
});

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
