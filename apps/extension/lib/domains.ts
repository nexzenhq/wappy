/** Groups the hosts a page loaded from into first and third parties. */
import type { PageResource } from "./detect/collect-page";

export type DomainGroup = {
  /** Registrable domain, e.g. "googletagmanager.com". */
  domain: string;
  hosts: string[];
  requests: number;
  bytes: number;
  /** Request count per friendly type, e.g. { JS: 3, Img: 1 }. */
  types: Record<string, number>;
  /** Detected techs served from this domain. */
  techs: string[];
};

export type DomainReport = {
  firstParty: DomainGroup | null;
  thirdParties: DomainGroup[];
};

const TYPE_LABELS: Record<string, string> = {
  script: "JS",
  link: "CSS",
  css: "CSS",
  img: "Img",
  image: "Img",
  fetch: "XHR",
  xmlhttprequest: "XHR",
  beacon: "Beacon",
  iframe: "Frame",
  video: "Media",
  audio: "Media",
  font: "Font",
};

// Second-level labels under a ccTLD, as in example.co.uk or example.com.au.
const SECOND_LEVEL = /^(co|com|net|org|gov|edu|ac|or|ne|go|gob|nic)$/;

/** Close-enough registrable domain without shipping the Public Suffix List. */
export const registrableDomain = (host: string) => {
  if (/^[\d.]+$/.test(host) || host.includes(":")) return host;
  const parts = host.split(".");
  const last = parts.at(-1) ?? "";
  const keep =
    parts.length > 2 &&
    last.length === 2 &&
    SECOND_LEVEL.test(parts.at(-2) ?? "")
      ? 3
      : 2;
  return parts.slice(-keep).join(".");
};

const hostOf = (url: string) => {
  try {
    const { protocol, hostname } = new URL(url);
    return /^https?:$/.test(protocol) ? hostname : "";
  } catch {
    return "";
  }
};

export const groupDomains = (
  pageUrl: string,
  resources: PageResource[],
  scriptSrc: string[],
  techsByHost: Map<string, string[]>,
): DomainReport => {
  const pageDomain = registrableDomain(hostOf(pageUrl));
  const seen = new Set(resources.map((resource) => resource.url));
  const all = [
    ...resources,
    // Scripts that loaded before the timing buffer or were cleared from it.
    ...scriptSrc
      .filter((url) => !seen.has(url))
      .map((url) => ({ url, type: "script", bytes: 0 })),
  ];

  const groups = new Map<string, DomainGroup>();
  for (const { url, type, bytes } of all) {
    const host = hostOf(url);
    if (!host) continue;
    const domain = registrableDomain(host);
    let group = groups.get(domain);
    if (!group) {
      group = {
        domain,
        hosts: [],
        requests: 0,
        bytes: 0,
        types: {},
        techs: [],
      };
      groups.set(domain, group);
    }
    if (!group.hosts.includes(host)) group.hosts.push(host);
    group.requests += 1;
    group.bytes += bytes;
    const label = TYPE_LABELS[type] ?? "Other";
    group.types[label] = (group.types[label] ?? 0) + 1;
    for (const tech of techsByHost.get(host) ?? []) {
      if (!group.techs.includes(tech)) group.techs.push(tech);
    }
  }

  const firstParty = groups.get(pageDomain) ?? null;
  groups.delete(pageDomain);
  const thirdParties = [...groups.values()].sort(
    (a, b) => b.requests - a.requests || a.domain.localeCompare(b.domain),
  );
  return { firstParty, thirdParties };
};
