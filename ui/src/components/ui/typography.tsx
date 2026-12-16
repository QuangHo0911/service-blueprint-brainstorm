import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const typographyVariants = cva("m-0", {
  variants: {
    variant: {
      display:
        "text-display font-[var(--type-display-fw)] tracking-[var(--type-display-ls)]",
      h1: "text-h1 font-[var(--type-h1-fw)] tracking-[var(--type-h1-ls)]",
      h2: "text-h2 font-[var(--type-h2-fw)] tracking-[var(--type-h2-ls)]",
      h3: "text-h3 font-[var(--type-h3-fw)] tracking-[var(--type-h3-ls)]",
      body: "text-body font-[var(--type-body-fw)] tracking-[var(--type-body-ls)]",
      caption:
        "text-caption font-[var(--type-caption-fw)] tracking-[var(--type-caption-ls)]",
    },
    weight: {
      regular: "font-[var(--fw-regular)]",
      medium: "font-[var(--fw-medium)]",
      semibold: "font-[var(--fw-semibold)]",
      bold: "font-[var(--fw-bold)]",
    },
    tone: {
      default: "text-foreground",
      secondary: "text-secondary-foreground",
      muted: "text-muted-foreground",
      primary: "text-primary",
      warning: "text-warning",
      destructive: "text-destructive",
      success: "text-success",
    },
  },
  defaultVariants: {
    variant: "body",
    tone: "default",
  },
});

type AllowedTag = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div" | "dt" | "dd";

const defaultElement: Record<
  NonNullable<VariantProps<typeof typographyVariants>["variant"]>,
  AllowedTag
> = {
  display: "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  body: "p",
  caption: "span",
};

export interface TypographyProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof typographyVariants> {
  as?: AllowedTag;
  tabular?: boolean;
  kpiRole?: "value" | "label";
}

export const Typography: React.FC<TypographyProps> = ({
  as,
  variant = "body",
  weight,
  tone,
  tabular = false,
  kpiRole,
  className,
  ...props
}) => {
  const Tag = as || defaultElement[variant || "body"];
  const kpiCls =
    kpiRole === "value"
      ? "text-[length:var(--kpi-value-fs)] leading-[var(--kpi-value-lh)]"
      : kpiRole === "label"
        ? "text-[length:var(--kpi-label-fs)] leading-[var(--kpi-label-lh)]"
        : "";
  return (
    <Tag
      className={cn(
        typographyVariants({ variant, weight, tone }),
        kpiCls,
        tabular && "num-cell",
        className,
      )}
      {...props}
    />
  );
};
