import React, { useState } from "react";
import { ONTOLOGY, isColorValue, resolveTokenChain, type OntologyComponent } from "../ontology";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Typography } from "@/components/ui/typography";
import { SvgIcon, type IconName } from "@/components/blueprint/SvgIcon";
import { EmotionSplineChart } from "@/components/blueprint/EmotionSplineChart";
import { getUiStrings } from "@/lib/i18n";

interface ComponentsPageProps {
  onToast: (msg: string) => void;
}

const ALL_ICONS: IconName[] = [
  "star",
  "check",
  "arrow-left",
  "arrow-right",
  "chevron-down",
  "chevron-left",
  "chevron-right",
  "alert",
  "shield",
  "clock",
  "x",
];

const DEMO_STAGES = [
  {
    id: 1,
    code: "S1",
    name: "1. Discovery",
    goal: "Find menu",
    timeOffPeak: "2 min",
    timePeak: "3 min",
    cxRole: "hygiene" as const,
    emotion: 3,
  },
  {
    id: 2,
    code: "S2",
    name: "2. Signature Tasting",
    goal: "Sample roast",
    timeOffPeak: "4 min",
    timePeak: "5 min",
    cxRole: "signature-peak" as const,
    emotion: 5,
  },
  {
    id: 3,
    code: "S3",
    name: "3. Queue & Wait",
    goal: "Track order",
    timeOffPeak: "3 min",
    timePeak: "7 min",
    cxRole: "hygiene" as const,
    emotion: 3,
  },
  {
    id: 4,
    code: "S4",
    name: "4. Warm Handoff",
    goal: "Receive order",
    timeOffPeak: "1 min",
    timePeak: "2 min",
    cxRole: "positive-ending" as const,
    emotion: 5,
  },
];

export const ComponentsPage: React.FC<ComponentsPageProps> = ({ onToast }) => {
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");

  // Interactive demo states
  const [selectVal, setSelectVal] = useState<string>("barista");
  const [togglePressed, setTogglePressed] = useState<boolean>(true);
  const [loadMode, setLoadMode] = useState<string>("offpeak");
  const [demoTab, setDemoTab] = useState<string>("matrix");
  const [demoInput, setDemoInput] = useState<string>("");
  const [selectedStage, setSelectedStage] = useState<number | string>(2);

  const q = search.trim().toLowerCase();
  const demoT = getUiStrings("en", {
    title: "Demo",
    businessModel: "Demo",
    location: "Demo",
  });

  const filtered = ONTOLOGY.components.filter((c) => {
    const matchSource = sourceFilter === "all" || c.source === sourceFilter;
    const matchQ =
      !q ||
      c.label.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      c.a11y.toLowerCase().includes(q);
    return matchSource && matchQ;
  });

  const renderLivePreview = (cmp: OntologyComponent) => {
    switch (cmp.id) {
      case "dso:Button":
        return (
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="default" onClick={() => onToast("Clicked Primary Button (Body 16px)")}>
              Primary · Body
            </Button>
            <Button variant="outline" onClick={() => onToast("Clicked Outline Button")}>
              Outline
            </Button>
            <Button variant="ghost" onClick={() => onToast("Clicked Ghost Button")}>
              Ghost
            </Button>
            <Button variant="destructive" size="sm" onClick={() => onToast("Clicked Destructive")}>
              <SvgIcon name="shield" />
              <span>Recovery SLA</span>
            </Button>
            <Button variant="outline" size="sm">
              Small · Caption
            </Button>
            <Button variant="link" size="inline">
              <span>Link CTA</span>
              <SvgIcon name="arrow-right" />
            </Button>
            <Button variant="outline" size="icon" aria-label="Icon button">
              <SvgIcon name="x" />
            </Button>
            <Button variant="default" loading>
              Loading
            </Button>
            <Button variant="default" disabled>
              Disabled
            </Button>
          </div>
        );

      case "dso:Badge":
        return (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">Experience Promise</Badge>
            <Badge variant="neutral">Neutral · 32</Badge>
            <Badge variant="ink">S1 · Ink</Badge>
            <Badge variant="success">Target &ge; 96%</Badge>
            <Badge variant="warning">
              <SvgIcon name="star" />
              <span>Peak</span>
            </Badge>
            <Badge variant="destructive">
              <SvgIcon name="alert" />
              <span>Bottleneck</span>
            </Badge>
            <Badge variant="actor-dot" dotClassName="dot-c5">
              <span>Roaster</span>
            </Badge>
            <Badge variant="chip">Chip Item</Badge>
          </div>
        );

      case "dso:Typography":
        return (
          <div className="flex flex-col gap-2">
            <Typography as="div" variant="h2">
              Heading 2 — 24px / 32px
            </Typography>
            <Typography as="div" variant="h3" tone="primary">
              Heading 3 — 20px / 28px (Unified KPI Role · Off-peak)
            </Typography>
            <Typography as="div" variant="h3" tone="warning">
              Heading 3 — 20px / 28px (Unified KPI Role · Peak Warning)
            </Typography>
            <Typography as="p" variant="body" tone="secondary">
              Body Baseline — 16px / 24px (Vietnamese diacritics: ế, ộ, ử, ẫ, đ)
            </Typography>
            <Typography as="span" variant="caption" tone="muted">
              Caption Floor — 12px / 16px · Uppercase &amp; Badges
            </Typography>
          </div>
        );

      case "dso:DropdownMenu":
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <span>Export</span>
                <SvgIcon name="chevron-down" className="text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onSelect={() => onToast("Selected: Print")}>Print</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onToast("Selected: Export CSV")}>Export CSV</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onToast("Selected: Export Markdown")}>Export Markdown</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onToast("Selected: Export JSON")}>Export JSON</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );

      case "dso:Select":
        return (
          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={selectVal}
              onValueChange={(v) => {
                setSelectVal(v);
                onToast(`Actor selected: ${v}`);
              }}
              ariaLabel="Demo actor filter"
              options={[
                { value: "all", label: "All Actors" },
                { value: "barista", label: "Barista / Roaster" },
                { value: "qc", label: "QC Inspector" },
                { value: "sale", label: "Sales & Care" },
              ]}
            />
            <Typography as="span" variant="caption" tone="muted">
              Zero native &lt;select&gt; — Radix Popover portal listbox
            </Typography>
          </div>
        );

      case "dso:Tabs":
        return (
          <Tabs value={demoTab} onValueChange={setDemoTab} className="w-full">
            <TabsList className="border-b border-border w-full">
              <TabsTrigger value="matrix">Matrix</TabsTrigger>
              <TabsTrigger value="inventory">
                <span>Inventory</span>
                <Badge variant="neutral" className="num-cell">32</Badge>
              </TabsTrigger>
              <TabsTrigger value="bottlenecks">
                <span>Bottlenecks</span>
                <Badge variant="neutral" className="num-cell">5</Badge>
              </TabsTrigger>
            </TabsList>
            <TabsContent value="matrix" className="pt-3">
              <Typography as="p" variant="caption" tone="secondary">
                Active tab: Matrix — Primary Blue (#2563eb) bottom border indicator.
              </Typography>
            </TabsContent>
            <TabsContent value="inventory" className="pt-3">
              <Typography as="p" variant="caption" tone="secondary">
                Active tab: Inventory — 32 operational items (zero internal IDs shown).
              </Typography>
            </TabsContent>
            <TabsContent value="bottlenecks" className="pt-3">
              <Typography as="p" variant="caption" tone="secondary">
                Active tab: Bottlenecks — Off-peak vs Peak duration comparison.
              </Typography>
            </TabsContent>
          </Tabs>
        );

      case "dso:ToggleGroup":
        return (
          <div className="flex flex-wrap items-center gap-4">
            <ToggleGroup
              type="single"
              value={loadMode}
              onValueChange={(v) => {
                if (v) setLoadMode(v);
              }}
              aria-label="Demo load mode"
            >
              <ToggleGroupItem value="offpeak" tone="primary">
                Off-peak
              </ToggleGroupItem>
              <ToggleGroupItem value="peak" tone="warning">
                Peak Hours
              </ToggleGroupItem>
            </ToggleGroup>
            <Typography as="span" variant="caption" tone="muted">
              Concentric radius: 8px outer track / 4px inner segment
            </Typography>
          </div>
        );

      case "dso:Toggle":
        return (
          <div className="flex flex-wrap items-center gap-3">
            <Toggle pressed={togglePressed} onPressedChange={setTogglePressed}>
              <SvgIcon name="alert" />
              <span>Fail Points</span>
            </Toggle>
            <Typography as="span" variant="caption" tone="muted">
              State: {togglePressed ? "Pressed (destructive soft fill)" : "Idle (outline)"}
            </Typography>
          </div>
        );

      case "dso:Input":
        return (
          <div className="max-w-sm flex flex-col gap-1.5">
            <Input
              type="search"
              value={demoInput}
              onChange={(e) => setDemoInput(e.target.value)}
              placeholder="Search items, actions..."
              aria-label="Demo search input"
            />
            <Typography as="span" variant="caption" weight="regular" tone="muted">
              Body role (16px) prevents automatic zoom on iOS Safari.
            </Typography>
          </div>
        );

      case "dso:Card":
        return (
          <Card className="max-w-md bg-subtle">
            <CardHeader className="pb-2">
              <Typography as="h3" variant="h3">
                Hairline Surface Card
              </Typography>
            </CardHeader>
            <CardContent>
              <Typography as="p" variant="body" tone="secondary">
                1px border (--card-border), 12px radius (--card-radius), zero box-shadow.
              </Typography>
            </CardContent>
          </Card>
        );

      case "dso:Table":
        return (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Metric</TableHead>
                <TableHead>Baseline</TableHead>
                <TableHead>Target</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-semibold">Completion Rate</TableCell>
                <TableCell className="text-secondary-foreground num-cell">82%</TableCell>
                <TableCell>
                  <Badge variant="success" className="num-cell">&ge; 96%</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-semibold">Delivery SLA</TableCell>
                <TableCell className="text-secondary-foreground num-cell">4.5 days</TableCell>
                <TableCell>
                  <Badge variant="primary" className="num-cell">&le; 3 days</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        );

      case "dso:Sheet":
        return (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="default" size="sm">
                <span>Open Inspector Sheet</span>
                <SvgIcon name="arrow-right" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <div className="flex items-center justify-between border-b border-border p-[var(--sheet-pad)]">
                <SheetTitle className="m-0 text-h3 font-bold text-foreground">
                  Stage Inspector Preview
                </SheetTitle>
                <SheetDescription className="sr-only">Interactive Sheet preview</SheetDescription>
                <SheetClose asChild>
                  <Button variant="outline" size="icon" aria-label="Close">
                    <SvgIcon name="x" />
                  </Button>
                </SheetClose>
              </div>
              <div className="p-[var(--sheet-pad)] flex flex-col gap-3">
                <Badge variant="primary" className="self-start">Radix Dialog Focus Trap</Badge>
                <Typography as="p" variant="body" tone="secondary">
                  Supports Escape key, overlay backdrop dismiss, focus restoration, and section scroll-margin-top anchors.
                </Typography>
              </div>
            </SheetContent>
          </Sheet>
        );

      case "dso:Toast":
        return (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onToast("Exported CSV (32 rows)")}
          >
            Trigger Live Toast
          </Button>
        );

      case "dso:BoundaryLineDivider":
        return (
          <div className="flex flex-col gap-2 rounded-md border border-border overflow-hidden">
            <div className="bp-divider-row line-interaction">
              <div className="bp-divider-sticky">
                <SvgIcon name="chevron-down" />
                <span className="font-semibold">Line of Interaction</span>
                <span>·</span>
                <span className="font-normal">Direct Customer &amp; Frontstage</span>
              </div>
            </div>
            <div className="bp-divider-row line-visibility">
              <div className="bp-divider-sticky">
                <SvgIcon name="chevron-down" />
                <span className="font-semibold">Line of Visibility</span>
                <span>·</span>
                <span className="font-normal text-secondary-foreground">Backstage Hidden from Customer</span>
              </div>
            </div>
            <div className="bp-divider-row line-internal">
              <div className="bp-divider-sticky">
                <SvgIcon name="chevron-down" />
                <span className="font-semibold">Line of Internal Interaction</span>
                <span>·</span>
                <span className="font-normal text-muted-foreground">Support Systems &amp; Operational Inventory</span>
              </div>
            </div>
          </div>
        );

      case "dso:EmotionSplineChart":
        return (
          <div className="overflow-x-auto rounded-md border border-border">
            <div className="bp-grid-wrap" style={{ ["--bp-stage-count" as string]: "4", minWidth: "700px" }}>
              <EmotionSplineChart
                stages={DEMO_STAGES}
                selectedStageId={selectedStage}
                t={demoT}
                onSelectStage={(sid) => setSelectedStage(sid)}
              />
            </div>
          </div>
        );

      case "dso:SvgIcon":
        return (
          <div className="flex flex-wrap gap-2">
            {ALL_ICONS.map((name) => (
              <div
                key={name}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-subtle px-2.5 py-1.5"
              >
                <SvgIcon name={name} />
                <Typography as="span" variant="caption" weight="medium" tone="secondary">
                  {name}
                </Typography>
              </div>
            ))}
          </div>
        );

      default:
        return (
          <div className="rounded-md border border-border bg-subtle p-4 flex flex-wrap items-center justify-between gap-2">
            <Typography as="span" variant="body" tone="secondary">
              Multi-stage horizontal Service Blueprint Matrix organism (5 lanes on v1.1, 6 lanes on v1.2, sticky lane headers, actor dimming, fail-point overlay).
            </Typography>
            <Badge variant="primary">6-lane-v12 / 5-lane-v11</Badge>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <Typography as="h1" variant="h1">
            Component Library ({ONTOLOGY.components.length})
          </Typography>
          <Typography as="p" variant="caption" weight="regular" tone="muted">
            Interactive live previews of every shadcn/ui and Domain component registered in design-system-ontology.json.
          </Typography>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-full sm:w-56">
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter components..."
              aria-label="Filter components"
            />
          </div>
          <ToggleGroup
            type="single"
            value={sourceFilter}
            onValueChange={(v) => {
              if (v) setSourceFilter(v);
            }}
            aria-label="Filter by library source"
          >
            <ToggleGroupItem value="all">All ({ONTOLOGY.components.length})</ToggleGroupItem>
            <ToggleGroupItem value="shadcn/ui">shadcn/ui</ToggleGroupItem>
            <ToggleGroupItem value="domain">Domain</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {filtered.map((cmp) => (
          <Card key={cmp.id}>
            <CardHeader className="flex flex-col gap-2 border-b border-border pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Typography as="h2" variant="h3" weight="bold">
                    {cmp.label}
                  </Typography>
                  <Badge variant={cmp.source === "shadcn/ui" ? "primary" : "ink"}>
                    {cmp.source}
                  </Badge>
                  {cmp.radixPrimitive && (
                    <Badge variant="neutral">{cmp.radixPrimitive}</Badge>
                  )}
                </div>
                <Typography as="span" variant="caption" weight="regular" tone="muted">
                  {cmp.file}
                </Typography>
              </div>
              <Typography as="p" variant="caption" weight="regular" tone="secondary">
                A11y Contract: {cmp.a11y}
              </Typography>
            </CardHeader>

            <CardContent className="pt-5 flex flex-col gap-5">
              {/* Live Interactive Preview Stage */}
              <div className="rounded-md border border-border bg-background p-5">
                {renderLivePreview(cmp)}
              </div>

              {/* Metadata Grid rendered from Ontology */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {cmp.variants && cmp.variants.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <Typography as="span" variant="caption" tone="muted">
                      Variants
                    </Typography>
                    <div className="flex flex-wrap gap-1.5">
                      {cmp.variants.map((v) => (
                        <Badge key={v} variant="chip">{v}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {cmp.states && cmp.states.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <Typography as="span" variant="caption" tone="muted">
                      Supported States
                    </Typography>
                    <div className="flex flex-wrap gap-1.5">
                      {cmp.states.map((st) => (
                        <Badge key={st} variant="neutral">{st}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <Typography as="span" variant="caption" tone="muted">
                    Bound Tokens ({cmp.tokens.length})
                  </Typography>
                  <div className="flex flex-wrap gap-1.5">
                    {cmp.tokens.map((tid) => {
                      const res = resolveTokenChain(tid);
                      const isCol = isColorValue(res.resolvedValue);
                      return (
                        <Badge key={tid} variant="chip">
                          {isCol && (
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full border border-border"
                              style={{ background: res.resolvedValue }}
                            />
                          )}
                          <span>{res.cssVar}</span>
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
