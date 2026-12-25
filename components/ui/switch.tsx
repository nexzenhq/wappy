import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ComponentProps } from "preact";
import { cn } from "./index";

export const Switch = ({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseSwitch.Root>, "className"> & {
  className?: string;
}) => (
  <BaseSwitch.Root
    className={cn(
      "group inline-flex h-[18px] w-8 shrink-0 items-center rounded-full bg-cream/20 p-0.5 ring-1 ring-cream/15 transition-colors ring-inset data-checked:bg-iris",
      className,
    )}
    {...props}
  >
    <BaseSwitch.Thumb className="size-3.5 rounded-full bg-cream shadow-sm transition-transform group-data-checked:translate-x-3.5" />
  </BaseSwitch.Root>
);
