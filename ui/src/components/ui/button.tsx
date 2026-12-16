import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--btn-radius)] font-[var(--fw-medium)] cursor-pointer transition-colors disabled:pointer-events-none disabled:opacity-45 touch-target",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover-primary",
        outline:
          "border border-[var(--btn-outline-border)] bg-[var(--btn-outline-bg)] text-foreground hover-surface",
        ghost: "bg-transparent text-foreground hover-surface",
        link: "bg-transparent text-primary hover-accent px-2 py-1 font-[var(--fw-semibold)]",
        destructive:
          "border border-destructive-border bg-destructive-soft text-destructive",
      },
      size: {
        default:
          "h-10 px-[var(--btn-px)] text-[length:var(--btn-default-fs)] leading-[var(--btn-default-lh)]",
        sm: "h-8 px-[var(--btn-px)] text-[length:var(--btn-sm-fs)] leading-[var(--btn-sm-lh)] font-[var(--fw-semibold)]",
        inline:
          "h-auto px-0 py-1 text-[length:var(--btn-sm-fs)] leading-[var(--btn-sm-lh)] font-[var(--fw-semibold)]",
        icon: "h-8 w-8 p-0 text-[length:var(--btn-sm-fs)] leading-[var(--btn-sm-lh)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading = false, disabled, type = "button", children, ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={Boolean(disabled || loading)}
      aria-busy={loading || undefined}
      data-loading={loading ? "true" : undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="inline-block h-3 w-3 rounded-[var(--radius-pill)] border-2 border-current border-t-transparent animate-spin"
        />
      )}
      {children}
    </button>
  ),
);
Button.displayName = "Button";
