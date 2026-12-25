// Plain clsx, no tailwind-merge: callers add classes, never override them.
import { clsx as cn } from "clsx";
import type { ComponentProps } from "preact";

export { cn };

export const Card = ({ className, ...props }: ComponentProps<"section">) => (
  <section
    className={cn("rounded-xl bg-black/35 px-3 text-cream", className)}
    {...props}
  />
);

/** Small uppercase label above a card. */
export const SectionLabel = ({
  className,
  children,
  ...props
}: ComponentProps<"h2">) => (
  <h2
    className={cn(
      "px-1 pt-2 pb-1 text-[10px] font-semibold tracking-wide text-cream/50 uppercase",
      className,
    )}
    {...props}
  >
    {children}
  </h2>
);

export const IconButton = ({
  className,
  ...props
}: ComponentProps<"button">) => (
  <button
    type="button"
    className={cn(
      "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-cream/80 transition hover:text-apricot disabled:opacity-50",
      className,
    )}
    {...props}
  />
);

/** A rounded tag, e.g. a version or an evidence line. */
export const Chip = ({ className, ...props }: ComponentProps<"span">) => (
  <span
    className={cn(
      "inline-flex items-center rounded-md bg-cream/8 px-1.5 py-0.5 text-[10.5px] leading-tight text-cream/70",
      className,
    )}
    {...props}
  />
);
