/** The hostname without "www.", or the input when it isn't a URL. */
export const hostname = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** Path, query and all, e.g. "/pricing?plan=pro"; "/" for a site's root. */
export const pagePath = (url: string) => {
  try {
    const { pathname, search } = new URL(url);
    return `${pathname}${search}`;
  } catch {
    return "";
  }
};

const relative = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 86_400_000],
  ["month", 30 * 86_400_000],
  ["week", 7 * 86_400_000],
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

/** "5 minutes ago", "yesterday", "just now". */
export const formatAge = (timestamp: number, now = Date.now()) => {
  const elapsed = timestamp - now;
  for (const [unit, size] of STEPS) {
    if (Math.abs(elapsed) >= size)
      return relative.format(Math.round(elapsed / size), unit);
  }
  return "just now";
};
