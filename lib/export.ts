import type { Report } from "./messages";

/** The report as readable JSON: ISO time, no internal icon file names. */
export const reportToJson = (report: Report) =>
  JSON.stringify(
    {
      ...report,
      analyzedAt: new Date(report.analyzedAt).toISOString(),
      techs: report.techs.map(({ icon: _icon, ...tech }) => tech),
    },
    null,
    2,
  );
