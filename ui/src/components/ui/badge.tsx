import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-caption font-semibold whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "border-border bg-muted text-secondary-foreground",
        primary:
          "border-[var(--badge-primary-border)] bg-[var(--badge-primary-bg)] text-[var(--badge-primary-fg)]",
        ink: "border-foreground bg-foreground text-primary-foreground",
        success: "border-success-border bg-success-soft text-success",
        warning: "border-warning-border bg-warning-soft text-warning",
        destructive:
          "border-destructive-border bg-destructive-soft text-destructive",
        chip: "rounded-sm border-border bg-muted text-foreground font-medium whitespace-normal",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
