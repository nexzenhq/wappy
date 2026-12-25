// Shapes shared by the background worker and the popup.
import type { DomainReport } from "./domains";
import type { DetectedTech } from "./detect/tech-detect";
import type { SecurityReport } from "./security";

export type Report = {
  url: string;
  analyzedAt: number;
  techs: DetectedTech[];
  security: SecurityReport;
  domains: DomainReport;
  /** False when the header refetch failed, so header-based results are missing. */
  headersRead: boolean;
};

export type Message = {
  type: "analyze";
  tabId: number;
  /** Skip the cached report, e.g. after an SPA navigation. */
  fresh?: boolean;
};

export type AnalyzeResult =
  | { ok: true; report: Report }
  | { ok: false; error: string };
