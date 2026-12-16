import * as React from "react";
import * as TogglePrimitive from "@radix-ui/react-toggle";
import { cn } from "@/lib/utils";

export const Toggle = React.forwardRef<
  React.ComponentRef<typeof TogglePrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root>
>(({ className, ...props }, ref) => (
  <TogglePrimitive.Root
    ref={ref}
    className={cn(
      "inline-flex h-8 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--btn-radius)] border border-[var(--btn-outline-border)] bg-[var(--btn-outline-bg)] px-[var(--btn-px)] text-[length:var(--btn-sm-fs)] leading-[var(--btn-sm-lh)] font-[var(--fw-semibold)] text-foreground cursor-pointer transition-colors touch-target hover-surface data-[state=on]:border-[var(--toggle-pressed-border)] data-[state=on]:bg-[var(--toggle-pressed-bg)] data-[state=on]:text-[var(--toggle-pressed-fg)]",
      className,
    )}
    {...props}
  />
));
Toggle.displayName = TogglePrimitive.Root.displayName;
