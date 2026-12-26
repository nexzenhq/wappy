import { Card, SectionLabel } from "@/components/ui";
import type { DomainGroup, DomainReport } from "@/lib/domains";

const formatBytes = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : bytes >= 1024
      ? `${Math.round(bytes / 1024)} KB`
      : "";

const DomainRow = ({ group }: { group: DomainGroup }) => {
  const size = formatBytes(group.bytes);
  const types = Object.entries(group.types)
    .map(([type, count]) => `${type} ${count}`)
    .join(" · ");
  return (
    <li className="border-b border-cream/10 py-1.5 last:border-0">
      {/* Stats wrap below the domain when both don't fit on one line. */}
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span
          className="max-w-full truncate font-semibold tracking-tight"
          title={group.hosts.join("\n")}
        >
          {group.domain}
        </span>
        <span className="ml-auto shrink-0 text-[11px] text-cream/50">
          {types}
          {size && ` · ${size}`}
        </span>
      </div>
      {group.techs.length > 0 && (
        <p
          className="truncate text-[11px] text-apricot/80"
          title={group.techs.join(", ")}
        >
          {group.techs.join(", ")}
        </p>
      )}
    </li>
  );
};

export const DomainsView = ({ domains }: { domains: DomainReport }) => {
  const { firstParty, thirdParties } = domains;
  const requests = thirdParties.reduce((sum, g) => sum + g.requests, 0);
  return (
    <>
      {firstParty && (
        <>
          <SectionLabel>First party</SectionLabel>
          <Card>
            <ul className="py-1">
              <DomainRow group={firstParty} />
            </ul>
          </Card>
        </>
      )}
      <SectionLabel>
        {thirdParties.length} third parties · {requests} requests
      </SectionLabel>
      {thirdParties.length > 0 ? (
        <Card>
          <ul className="py-1">
            {thirdParties.map((group) => (
              <DomainRow key={group.domain} group={group} />
            ))}
          </ul>
        </Card>
      ) : (
        <p className="px-2 py-6 text-center text-cream/60">
          This page loads nothing from other domains.
        </p>
      )}
    </>
  );
};
