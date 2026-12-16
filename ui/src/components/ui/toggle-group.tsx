import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { cn } from "@/lib/utils";

export const ToggleGroup = React.forwardRef<
  React.ComponentRef<typeof ToggleGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <ToggleGroupPrimitive.Root
    ref={ref}
    className={cn(
      "inline-flex items-center rounded-[var(--toggle-group-radius)] border border-[var(--toggle-group-border)] bg-[var(--toggle-group-bg)] p-[var(--space-tight)] gap-[var(--space-tight)]",
      className,
    )}
    {...props}
  />
));
ToggleGroup.displayName = ToggleGroupPrimitive.Root.displayName;

interface ToggleGroupItemProps
  extends React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item> {
  tone?: "primary" | "warning";
}

export const ToggleGroupItem = React.forwardRef<
  React.ComponentRef<typeof ToggleGroupPrimitive.Item>,
  ToggleGroupItemProps
>(({ className, tone = "primary", ...props }, ref) => (
  <ToggleGroupPrimitive.Item
    ref={ref}
    className={cn(
      "inline-flex h-8 items-center justify-center whitespace-nowrap rounded-[var(--toggle-group-item-radius)] px-3 text-[length:var(--toggle-group-fs)] leading-[var(--toggle-group-lh)] font-[var(--fw-medium)] text-secondary-foreground cursor-pointer transition-colors touch-target data-[state=on]:bg-[var(--toggle-group-active-bg)] data-[state=on]:font-[var(--fw-semibold)] data-[state=on]:border data-[state=on]:border-border",
      tone === "warning"
        ? "data-[state=on]:text-warning"
        : "data-[state=on]:text-[var(--toggle-group-active-fg)]",
      className,
    )}
    {...props}
  />
));
ToggleGroupItem.displayName = ToggleGroupPrimitive.Item.displayName;
