import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[var(--badge-radius)] border px-2 py-1 text-[length:var(--badge-fs)] leading-[var(--badge-lh)] font-[var(--fw-semibold)] whitespace-nowrap",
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
        "actor-dot":
          "border-border bg-muted text-secondary-foreground font-[var(--fw-semibold)]",
        chip: "rounded-sm border-border bg-muted text-foreground font-[var(--fw-medium)] whitespace-normal",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dotClassName?: string;
}

export function Badge({ className, variant, dotClassName, children, ...props }: BadgeProps) {
  if (variant === "actor-dot") {
    return (
      <span className={cn(badgeVariants({ variant }), className)} {...props}>
        <span className={cn("actor-dot", dotClassName)} aria-hidden="true" />
        {children}
      </span>
    );
  }
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {children}
    </span>
  );
}
