import { useEffect, useRef, useState } from "preact/hooks";
import { Card, Chip, cn, SectionLabel } from "@/components/ui";
import type { DetectedTech } from "@/lib/detect/tech-detect";

type Group = { label: string; techs: DetectedTech[] };

/** The open card: which row it came from and where it sits. */
type OpenCard = { key: string; tech: DetectedTech; top: number; left: number };

const CARD_WIDTH = 300;
const CARD_GAP = 6;

const TechIcon = ({
  tech,
  className,
}: {
  tech: DetectedTech;
  className: string;
}) => {
  const [failed, setFailed] = useState(false);
  return (
    // Upstream icons assume a light page, so they sit on a cream tile.
    <span
      aria-hidden="true"
      data-icon=""
      className={cn(
        "flex shrink-0 items-center justify-center rounded-md font-bold",
        tech.icon && !failed
          ? "bg-cream/90 p-0.5"
          : "bg-cream/12 text-[10px] text-cream/70",
        className,
      )}
    >
      {tech.icon && !failed ? (
        <img
          src={`/tech/icons/${tech.icon}`}
          alt=""
          loading="lazy"
          className="size-full object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        tech.name.charAt(0)
      )}
    </span>
  );
};

const confidenceBadge = (tech: DetectedTech) => {
  if (tech.evidence.length === 0)
    return { label: "Implied", className: "bg-cream/8 text-cream/70" };
  if (tech.confidence >= 100)
    return { label: "Confident", className: "bg-good/15 text-good" };
  if (tech.confidence >= 75)
    return {
      label: `Likely · ${tech.confidence}%`,
      className: "bg-warn/15 text-warn",
    };
  return {
    label: `Possible · ${tech.confidence}%`,
    className: "bg-bad/15 text-bad",
  };
};

const ExternalIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M14 4h6v6" />
    <path d="M20 4 10 14" />
    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

const Relation = ({ label, names }: { label: string; names: string[] }) => (
  <p className="text-cream/70">
    <span className="text-cream/45">{label} </span>
    {names.join(", ")}
  </p>
);

const TechCard = ({
  card,
  onMount,
}: {
  card: OpenCard;
  onMount: (node: HTMLDialogElement | null) => void;
}) => {
  const { tech } = card;
  const confidence = confidenceBadge(tech);
  return (
    // Non-modal: the rows stay usable while it's open.
    <dialog
      open
      ref={onMount}
      aria-label={tech.name}
      tabIndex={-1}
      data-tech-card=""
      className="absolute z-20 m-0 flex flex-col gap-2.5 rounded-xl border-0 bg-[#111830] p-3 text-[11.5px] text-cream shadow-xl ring-1 ring-cream/12 outline-none [view-transition-name:tech-card]"
      style={{ top: card.top, left: card.left, width: CARD_WIDTH }}
    >
      <div className="flex items-start gap-2.5">
        <TechIcon
          tech={tech}
          className="size-9 p-1 text-sm [view-transition-name:tech-icon]"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="truncate text-[13px] font-semibold tracking-tight">
            {tech.name}
            {tech.version && (
              <span className="ml-1.5 font-normal text-cream/55">
                {tech.version}
              </span>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {tech.categories.length > 0 && (
              <span className="text-cream/55">
                {tech.categories.join(" · ")}
              </span>
            )}
            <span
              className={cn(
                "rounded-full px-1.5 py-px text-[10px] font-semibold",
                confidence.className,
              )}
            >
              {confidence.label}
            </span>
          </div>
        </div>
        {tech.website && (
          <a
            href={tech.website}
            target="_blank"
            rel="noreferrer"
            aria-label={`${tech.name} website`}
            title="Website"
            className="flex size-7 shrink-0 items-center justify-center rounded-md text-cream/60 transition hover:bg-cream/10 hover:text-cream"
          >
            <ExternalIcon />
          </a>
        )}
      </div>
      {tech.description && (
        <p className="leading-relaxed text-cream/75">{tech.description}</p>
      )}
      {tech.evidence.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold tracking-wide text-cream/45 uppercase">
            Detected via
          </span>
          <ul className="flex flex-col gap-0.5 font-mono text-[11px] text-cream/70">
            {tech.evidence.map((line) => (
              <li key={line} className="truncate" title={line}>
                {line}
              </li>
            ))}
          </ul>
        </div>
      )}
      {tech.impliedBy.length > 0 && (
        <Relation label="Implied by" names={tech.impliedBy} />
      )}
      {tech.implies.length > 0 && (
        <Relation label="Implies" names={tech.implies} />
      )}
    </dialog>
  );
};

const TechRow = ({
  tech,
  rowKey,
  open,
  onToggle,
}: {
  tech: DetectedTech;
  rowKey: string;
  open: boolean;
  onToggle: (row: HTMLElement) => void;
}) => (
  <li className="border-b border-cream/10 last:border-0">
    <button
      type="button"
      aria-expanded={open}
      data-row={rowKey}
      onClick={(event) => onToggle(event.currentTarget)}
      className={cn(
        "flex w-full items-center gap-2 py-[5px] text-left transition-opacity",
        open && "opacity-40",
      )}
    >
      <TechIcon tech={tech} className="size-[18px]" />
      <span className="truncate font-semibold tracking-tight">{tech.name}</span>
      {tech.version && <Chip className="shrink-0">{tech.version}</Chip>}
      {(tech.confidence < 100 || tech.evidence.length === 0) && (
        <span className="ml-auto shrink-0 pl-1 text-[10.5px] text-cream/45">
          {tech.evidence.length === 0 ? "implied" : `${tech.confidence}%`}
        </span>
      )}
    </button>
  </li>
);

/** Techs per category, in detection priority order. A tech in several categories is listed in each, like Wappalyzer. */
const groupByCategory = (techs: DetectedTech[]): Group[] => {
  const groups = new Map<string, DetectedTech[]>();
  for (const tech of techs) {
    const categories = tech.categories.length > 0 ? tech.categories : ["Other"];
    for (const category of categories) {
      groups.set(category, [...(groups.get(category) ?? []), tech]);
    }
  }
  return [...groups].map(([label, group]) => ({ label, techs: group }));
};

/**
 * Two columns, each group placed in the shorter one, so they stay even
 * without lining up like a grid. A label weighs about one and a half rows.
 */
export const splitColumns = <T extends { techs: unknown[] }>(groups: T[]) => {
  const columns: [T[], T[]] = [[], []];
  const heights = [0, 0];
  for (const group of groups) {
    const index = (heights[0] ?? 0) <= (heights[1] ?? 0) ? 0 : 1;
    columns[index].push(group);
    heights[index] = (heights[index] ?? 0) + 1.5 + group.techs.length;
  }
  return columns;
};

/** Gives the row (or nothing) the names the card uses, so the two morph. */
const nameRow = (row: HTMLElement | null | undefined, named: boolean) => {
  if (!row) return;
  row.style.viewTransitionName = named ? "tech-card" : "";
  const icon = row.querySelector<HTMLElement>("[data-icon]");
  if (icon) icon.style.viewTransitionName = named ? "tech-icon" : "";
};

/** Runs `update` in a view transition when the browser and user allow it. */
const morph = (update: () => void): Promise<void> => {
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    update();
    return Promise.resolve();
  }
  // Preact renders on a microtask; the timeout lets it commit first.
  return document.startViewTransition(async () => {
    update();
    await new Promise((resolve) => setTimeout(resolve));
  }).finished;
};

export const StackView = ({ techs }: { techs: DetectedTech[] }) => {
  const [open, setOpen] = useState<OpenCard | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const columns = splitColumns(groupByCategory(techs));

  const findRow = (key: string) =>
    containerRef.current?.querySelector<HTMLElement>(
      `[data-row="${CSS.escape(key)}"]`,
    );

  const close = () => {
    if (!open) return;
    const row = findRow(open.key);
    void morph(() => {
      nameRow(row, true);
      setOpen(null);
    }).then(() => nameRow(row, false));
  };

  const handleToggle = (key: string, tech: DetectedTech, row: HTMLElement) => {
    if (open?.key === key) return close();
    const container = containerRef.current;
    const column = row.closest<HTMLElement>("[data-column]");
    const card: OpenCard = {
      key,
      tech,
      // Rows sit in cards in columns; measure against the container.
      top:
        row.getBoundingClientRect().bottom -
        (container?.getBoundingClientRect().top ?? 0) +
        CARD_GAP,
      left: Math.max(
        0,
        Math.min(
          column?.offsetLeft ?? 0,
          (container?.clientWidth ?? CARD_WIDTH) - CARD_WIDTH,
        ),
      ),
    };
    if (open) {
      setOpen(card);
      return;
    }
    nameRow(row, true);
    void morph(() => {
      nameRow(row, false);
      setOpen(card);
    });
  };

  /** Grows the list so a card near the bottom can still scroll into view. */
  const handleCardMount = (node: HTMLDialogElement | null) => {
    const container = containerRef.current;
    if (!container) return;
    if (!node) {
      container.style.minHeight = "";
      return;
    }
    container.style.minHeight = `${node.offsetTop + node.offsetHeight + 12}px`;
    node.focus({ preventScroll: true });
    node.scrollIntoView({ block: "nearest" });
  };

  // Like a popover: a press outside the card and rows, or Escape, closes it.
  // Document listeners have no Preact equivalent.
  // oxlint-disable-next-line wappy/no-unreasoned-state-sync -- syncs with document pointer and key events
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest("[data-tech-card],[data-row]")) return;
      close();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close();
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  });

  if (techs.length === 0)
    return (
      <p className="px-2 py-10 text-center text-cream/60">
        No technologies detected.
      </p>
    );

  return (
    <div ref={containerRef} className="relative grid grid-cols-2 gap-x-3">
      {columns.map((groups, index) => (
        <div key={index} data-column="" className="min-w-0">
          {groups.map(({ label, techs: group }) => (
            <div key={label}>
              <SectionLabel className="truncate">{label}</SectionLabel>
              <Card>
                <ul className="py-1">
                  {group.map((tech) => {
                    const key = `${label}:${tech.name}`;
                    return (
                      <TechRow
                        key={key}
                        tech={tech}
                        rowKey={key}
                        open={open?.key === key}
                        onToggle={(row) => handleToggle(key, tech, row)}
                      />
                    );
                  })}
                </ul>
              </Card>
            </div>
          ))}
        </div>
      ))}
      {open && <TechCard card={open} onMount={handleCardMount} />}
    </div>
  );
};
