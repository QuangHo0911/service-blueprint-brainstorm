import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium cursor-pointer transition-colors disabled:pointer-events-none disabled:opacity-45 touch-target",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover-primary",
        outline:
          "border border-[var(--btn-outline-border)] bg-[var(--btn-outline-bg)] text-foreground hover-surface",
        ghost: "bg-transparent text-foreground hover-surface",
        link: "bg-transparent text-primary hover-accent px-2 py-1 font-semibold",
        destructive:
          "border border-destructive-border bg-destructive-soft text-destructive",
      },
      size: {
        default: "h-10 px-[var(--btn-px)] text-body",
        sm: "h-8 px-2.5 text-caption font-semibold",
        icon: "h-9 w-9 p-0 text-caption",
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
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";
