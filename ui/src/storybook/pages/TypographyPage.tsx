import React, { useState } from "react";
import { ONTOLOGY } from "../ontology";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Typography } from "@/components/ui/typography";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const ROLE_ROWS = [
  {
    variant: "display" as const,
    role: "Display",
    en: "Display",
    vi: "Tiêu đề",
    fsKey: "primitive.fs.40",
    lhKey: "primitive.lh.48",
    semSize: "--type-display-size",
    defaultWeight: 700,
    tracking: "-0.03em",
    usage: "Cover / Print Hero Title",
  },
  {
    variant: "h1" as const,
    role: "Heading 1",
    en: "Heading 1",
    vi: "Hành trình",
    fsKey: "primitive.fs.32",
    lhKey: "primitive.lh.40",
    semSize: "--type-h1-size",
    defaultWeight: 700,
    tracking: "-0.025em",
    usage: "Desktop Topbar H1",
  },
  {
    variant: "h2" as const,
    role: "Heading 2",
    en: "Heading 2",
    vi: "Phân bổ",
    fsKey: "primitive.fs.24",
    lhKey: "primitive.lh.32",
    semSize: "--type-h2-size",
    defaultWeight: 700,
    tracking: "-0.02em",
    usage: "Mobile H1, Tab Section Headings",
  },
  {
    variant: "h3" as const,
    role: "Heading 3",
    en: "Heading 3",
    vi: "Điểm nghẽn",
    fsKey: "primitive.fs.20",
    lhKey: "primitive.lh.28",
    semSize: "--type-h3-size",
    defaultWeight: 600,
    tracking: "-0.015em",
    usage: "Card / Sheet Title, Unified KPI Values (700 tabular)",
  },
  {
    variant: "body" as const,
    role: "Body (Baseline)",
    en: "Body",
    vi: "Văn bản tiếng Việt",
    fsKey: "primitive.fs.16",
    lhKey: "primitive.lh.24",
    semSize: "--type-body-size",
    defaultWeight: 400,
    tracking: "0em",
    usage: "Prose, Matrix Cells, Table Rows, Default Button, Tabs, Input",
  },
  {
    variant: "caption" as const,
    role: "Caption (Floor)",
    en: "Caption",
    vi: "ĐƯỜNG TẦM NHÌN",
    fsKey: "primitive.fs.12",
    lhKey: "primitive.lh.16",
    semSize: "--type-caption-size",
    defaultWeight: 600,
    tracking: "0.01em",
    usage: "Small Button, Link CTA, Badges, KPI Labels, Lane & Boundary Labels, Table Heads",
  },
];

const WEIGHTS: { label: string; prop: "bold" | "semibold" | "medium" | "regular"; value: number }[] = [
  { label: "Bold", prop: "bold", value: 700 },
  { label: "Semibold", prop: "semibold", value: 600 },
  { label: "Medium", prop: "medium", value: 500 },
  { label: "Regular", prop: "regular", value: 400 },
];

export const TypographyPage: React.FC = () => {
  const [sampleLang, setSampleLang] = useState<"en" | "vi">("en");
  const ts = ONTOLOGY.ontologyMeta.typographyScale;
  const primTypo = ONTOLOGY.tokens.primitive.typography;
  const primRadii = Object.entries(ONTOLOGY.tokens.primitive.radius);
  const primSpace = Object.entries(ONTOLOGY.tokens.primitive.spacing);
  const primMotion = Object.entries(ONTOLOGY.tokens.primitive.motion);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">Golden Ratio &phi; = {ts.ratio}</Badge>
            <Badge variant="neutral">Base {ts.baselinePx}px</Badge>
            <Badge variant="neutral">{ts.roundingGridPx}px Grid Rounded</Badge>
            <Badge variant="neutral">Floor {ts.minFontSizePx}px</Badge>
          </div>
          <Typography as="h1" variant="h1">
            Typography &amp; Foundations
          </Typography>
          <Typography as="p" variant="caption" weight="regular" tone="muted">
            Single font stack: Be Vietnam Pro · Formula: max({ts.minFontSizePx}, round({ts.baselinePx} × {ts.ratio}^(n/2) / {ts.roundingGridPx}) × {ts.roundingGridPx}) · Enforced by DS-03.
          </Typography>
        </div>

        <ToggleGroup
          type="single"
          value={sampleLang}
          onValueChange={(v) => {
            if (v === "en" || v === "vi") setSampleLang(v);
          }}
          aria-label="Typography sample language"
        >
          <ToggleGroupItem value="en">Figma Labels (EN)</ToggleGroupItem>
          <ToggleGroupItem value="vi">Dấu Tiếng Việt (VI)</ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* Figma-Style 4 Weight x 6 Role Specimen Sheet */}
      <Card>
        <CardHeader>
          <Typography as="h2" variant="h2">
            Figma Specimen Matrix (6 Roles &times; 4 Weights)
          </Typography>
          <Typography as="p" variant="caption" weight="regular" tone="muted">
            Rendered live using the exact Typography component &amp; 3-tier tokens. Every size and line-height is divisible by 4px.
          </Typography>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div className="grid grid-cols-4 gap-8 min-w-[820px]">
            {WEIGHTS.map((w) => (
              <div key={w.value} className="flex flex-col gap-4 min-w-0">
                <div className="flex items-baseline justify-between border-b border-border pb-2">
                  <Typography as="span" variant="caption" weight="bold">
                    {w.label}
                  </Typography>
                  <Typography as="span" variant="caption" weight="regular" tone="muted" tabular>
                    {w.value}
                  </Typography>
                </div>
                <div className="flex flex-col gap-3">
                  {ROLE_ROWS.map((r) => {
                    const fsTok = primTypo[r.fsKey];
                    const lhTok = primTypo[r.lhKey];
                    const isDefault = w.value === r.defaultWeight;
                    return (
                      <div key={r.role} className="flex flex-col gap-1 min-w-0">
                        <Typography
                          as="div"
                          variant={r.variant}
                          weight={w.prop}
                          className="truncate"
                        >
                          {sampleLang === "en" ? r.en : r.vi}
                        </Typography>
                        <div className="flex items-center gap-1.5">
                          <Typography as="span" variant="caption" weight="regular" tone="muted" tabular>
                            {fsTok?.px}px / {lhTok?.px}px
                          </Typography>
                          {isDefault && (
                            <Typography as="span" variant="caption" weight="bold" tone="primary">
                              · Default
                            </Typography>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Full Spec Table rendered from JSON */}
      <Card>
        <CardHeader>
          <Typography as="h2" variant="h2">
            Typography Role Specification
          </Typography>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Formula</TableHead>
                <TableHead>Size (4px Grid)</TableHead>
                <TableHead>Line Height</TableHead>
                <TableHead>Weight</TableHead>
                <TableHead>Semantic Token</TableHead>
                <TableHead>Bound Components</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ROLE_ROWS.map((r) => {
                const fsTok = primTypo[r.fsKey];
                const lhTok = primTypo[r.lhKey];
                return (
                  <TableRow key={r.role}>
                    <TableCell data-label="Role" className="font-semibold whitespace-nowrap">
                      {r.role}
                    </TableCell>
                    <TableCell data-label="Formula" className="text-secondary-foreground whitespace-nowrap num-cell">
                      {fsTok?.formula || "—"}
                    </TableCell>
                    <TableCell data-label="Size" className="font-semibold whitespace-nowrap num-cell">
                      {fsTok?.px}px ({fsTok?.value})
                    </TableCell>
                    <TableCell data-label="Line Height" className="whitespace-nowrap num-cell">
                      {lhTok?.px}px ({lhTok?.value})
                    </TableCell>
                    <TableCell data-label="Weight" className="whitespace-nowrap num-cell">
                      {r.defaultWeight}
                    </TableCell>
                    <TableCell data-label="Semantic Token" className="whitespace-nowrap">
                      <Badge variant="primary">{r.semSize}</Badge>
                    </TableCell>
                    <TableCell data-label="Bound Components" className="text-secondary-foreground">
                      {r.usage}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Radii, Spacing & Motion Foundations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <Typography as="h2" variant="h2">
              Border Radius (Strict 4 Values)
            </Typography>
            <Typography as="p" variant="caption" weight="regular" tone="muted">
              Concentric nesting: 4px inner control inside 8px outer track. Enforced by DS-04.
            </Typography>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            {primRadii.map(([key, tok]) => (
              <div
                key={key}
                className="flex flex-col items-start gap-2 rounded-md border border-border bg-subtle p-4"
              >
                <div
                  className="h-12 w-20 border-2 border-primary bg-accent"
                  style={{ borderRadius: tok.value }}
                />
                <Typography as="span" variant="caption" weight="bold">
                  {tok.cssVar} ({tok.value})
                </Typography>
                <Typography as="span" variant="caption" weight="regular" tone="muted">
                  {tok.role}
                </Typography>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Typography as="h2" variant="h2">
              Spacing Scale (4px Base) &amp; Motion
            </Typography>
            <Typography as="p" variant="caption" weight="regular" tone="muted">
              8 harmonic spacing steps + snappy editorial easing with prefers-reduced-motion support.
            </Typography>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {primSpace.map(([key, tok]) => (
              <div key={key} className="flex items-center gap-3">
                <Typography as="span" variant="caption" weight="bold" className="w-36 shrink-0">
                  {tok.cssVar}
                </Typography>
                <Typography as="span" variant="caption" weight="medium" tone="muted" tabular className="w-12 shrink-0">
                  {tok.value}
                </Typography>
                <div className="flex-1">
                  <div className="h-3 rounded-sm bg-primary" style={{ width: tok.value }} />
                </div>
                <Typography as="span" variant="caption" weight="regular" tone="muted" className="hidden sm:inline">
                  {tok.role}
                </Typography>
              </div>
            ))}
            <div className="mt-2 border-t border-border pt-3 flex flex-wrap gap-2">
              {primMotion.map(([key, tok]) => (
                <Badge key={key} variant="neutral">
                  {tok.cssVar}: {tok.value}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
