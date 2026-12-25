import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import type { ComponentProps } from "preact";
import { cn } from "./index";

/**
 * shadcn-style overlay scrollbar: a thin thumb that shows on hover or scroll.
 * Size it with a max height on `className`; the viewport inherits it.
 */
export const ScrollArea = ({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof BaseScrollArea.Root>, "className"> & {
  className?: string;
}) => (
  <BaseScrollArea.Root
    className={cn("relative min-h-0 min-w-0 overflow-hidden", className)}
    {...props}
  >
    <BaseScrollArea.Viewport className="max-h-[inherit] w-full rounded-[inherit]">
      {/* Base UI sizes content to fit-content for horizontal scrolling; we
          only scroll vertically, so long text must truncate, not widen. */}
      <BaseScrollArea.Content style={{ minWidth: 0 }}>
        {children}
      </BaseScrollArea.Content>
    </BaseScrollArea.Viewport>
    <BaseScrollArea.Scrollbar className="my-1 mr-0.5 flex w-1.5 touch-none opacity-0 transition-opacity select-none data-hovering:opacity-100 data-scrolling:opacity-100">
      <BaseScrollArea.Thumb className="relative flex-1 rounded-full bg-cream/25 transition-colors hover:bg-cream/40 active:bg-cream/50" />
    </BaseScrollArea.Scrollbar>
  </BaseScrollArea.Root>
);
