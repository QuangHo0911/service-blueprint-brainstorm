import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const typographyVariants = cva("m-0", {
  variants: {
    variant: {
      display:
        "text-display font-bold tracking-[var(--type-display-ls)]",
      h1: "text-h1 font-bold tracking-[var(--type-h1-ls)]",
      h2: "text-h2 font-bold tracking-[var(--type-h2-ls)]",
      h3: "text-h3 font-semibold tracking-[var(--type-h3-ls)]",
      body: "text-body font-normal tracking-[var(--type-body-ls)]",
      caption: "text-caption font-semibold tracking-[var(--type-caption-ls)]",
    },
    weight: {
      regular: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
    },
    tone: {
      default: "text-foreground",
      secondary: "text-secondary-foreground",
      muted: "text-muted-foreground",
      primary: "text-primary",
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

const defaultElement: Record<NonNullable<VariantProps<typeof typographyVariants>["variant"]>, AllowedTag> = {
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
}

export const Typography: React.FC<TypographyProps> = ({
  as,
  variant = "body",
  weight,
  tone,
  tabular = false,
  className,
  ...props
}) => {
  const Tag = as || defaultElement[variant || "body"];
  return (
    <Tag
      className={cn(
        typographyVariants({ variant, weight, tone }),
        tabular && "num-cell",
        className,
      )}
      {...props}
    />
  );
};
