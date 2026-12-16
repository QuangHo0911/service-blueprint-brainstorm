import React from "react";
import { ONTOLOGY, flattenPrimitives, flattenSemantics } from "../ontology";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { SvgIcon } from "@/components/blueprint/SvgIcon";

interface OverviewPageProps {
  onNavigate: (page: string) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigate }) => {
  const meta = ONTOLOGY.ontologyMeta;
  const primCount = Object.keys(flattenPrimitives()).length;
  const semCount = Object.keys(flattenSemantics()).length;
  const cmpTokCount = Object.keys(ONTOLOGY.tokens.component).length;
  const totalTokens = primCount + semCount + cmpTokCount;

  const stats = [
    { label: "Total Design Tokens", value: `${totalTokens}`, sub: `${primCount} Prim · ${semCount} Sem · ${cmpTokCount} Cmp`, page: "colors" },
    { label: "UI & Domain Components", value: `${ONTOLOGY.components.length}`, sub: "shadcn/ui + Blueprint", page: "components" },
    { label: "Patterns & Slots", value: `${ONTOLOGY.patterns.length} / ${ONTOLOGY.slots.length}`, sub: `${ONTOLOGY.screens.length} Screens · ${ONTOLOGY.slotUsages.length} Usages`, page: "architecture" },
    { label: "Flows, Gates & Rulings", value: `${ONTOLOGY.flows.length} · ${ONTOLOGY.gates.length} · ${ONTOLOGY.rulings.length}`, sub: `${ONTOLOGY.rules.length} Enforced Rules`, page: "flows" },
  ];

  const ninePrimitives = [
    { name: "Component", count: ONTOLOGY.components.length, desc: "shadcn/ui Radix primitives & Service Blueprint domain organisms with variants, sizes, and A11y contracts.", page: "components" },
    { name: "Token", count: totalTokens, desc: "Strict 3-tier alias hierarchy: Primitive (raw) -> Semantic (purpose) -> Component (scoped).", page: "colors" },
    { name: "Slot", count: ONTOLOGY.slots.length, desc: "Typed insertion zones inside each Pattern & Screen declaring allowed components and max items.", page: "architecture" },
    { name: "Pattern", count: ONTOLOGY.patterns.length, desc: "Repeatable layout compositions mapped directly onto screens and tabs.", page: "architecture" },
    { name: "Rule", count: ONTOLOGY.rules.length, desc: "Hard behavioral & visual constraints verified automatically by DS-01..DS-08.", page: "governance" },
    { name: "Hierarchy", count: ONTOLOGY.hierarchies.length, desc: "Explicit visual priority rank (1..N) among sibling controls inside each multi-item slot.", page: "architecture" },
    { name: "Flow", count: ONTOLOGY.flows.length, desc: "End-to-end user journey steps linking trigger component, end goal, and next screen/state.", page: "flows" },
    { name: "Gate", count: ONTOLOGY.gates.length, desc: "Permission, record-status, and UI state preconditions (default, loading, empty, error, disabled).", page: "flows" },
    { name: "Ruling", count: ONTOLOGY.rulings.length, desc: "Auditable design decisions recording who decided, date, scope, rationale, and superseded rules.", page: "governance" },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Summary Card */}
      <Card>
        <CardHeader className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">v{meta.version}</Badge>
            <Badge variant="neutral">{meta.owlProfile}</Badge>
            <Badge variant="neutral">{meta.themeMode}</Badge>
            <Badge variant="neutral">Primary {meta.primaryColor}</Badge>
            <Badge variant="neutral">Updated {meta.updatedAt}</Badge>
          </div>
          <Typography as="h1" variant="h1">
            {meta.name}
          </Typography>
          <Typography as="p" variant="body" tone="secondary">
            {meta.purpose}
          </Typography>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Button variant="default" size="sm" onClick={() => onNavigate("colors")}>
            <span>Explore 3-Tier Colors</span>
            <SvgIcon name="arrow-right" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate("typography")}>
            <span>Typography Specimen</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate("components")}>
            <span>Live Components</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate("architecture")}>
            <span>Ontology Map</span>
          </Button>
        </CardContent>
      </Card>

      {/* Unified KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((st) => (
          <Card key={st.label} className="flex flex-col justify-between">
            <CardHeader className="pb-2">
              <Typography as="span" variant="caption" weight="medium" tone="muted">
                {st.label}
              </Typography>
              <Typography as="div" variant="h3" weight="bold" tabular tone="primary">
                {st.value}
              </Typography>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-2">
              <Typography as="span" variant="caption" weight="regular" tone="muted">
                {st.sub}
              </Typography>
              <Button variant="link" size="sm" onClick={() => onNavigate(st.page)} className="px-0 h-auto">
                <SvgIcon name="arrow-right" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 3-Tier Token Architecture Flow */}
      <Card>
        <CardHeader>
          <Typography as="h2" variant="h2">
            3-Tier Token Architecture
          </Typography>
          <Typography as="p" variant="caption" weight="regular" tone="muted">
            Components never read raw hex/px values directly — every value flows strictly through Primitive, Semantic, and Component layers.
          </Typography>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-md border border-border bg-subtle p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Badge variant="neutral">Tier 1</Badge>
                <Typography as="span" variant="caption" tone="muted" tabular>
                  {primCount} tokens
                </Typography>
              </div>
              <Typography as="h3" variant="h3">
                Primitive Tokens
              </Typography>
              <Typography as="p" variant="body" tone="secondary">
                Raw immutable palette scales (Zinc, Blue #2563eb, Emerald, Amber, Red) and Golden Ratio 4px-grid sizes.
              </Typography>
              <div className="flex items-center gap-2 pt-1">
                <span className="inline-block h-4 w-4 rounded-sm border border-border" style={{ background: "var(--primitive-blue-600)" }} />
                <Typography as="span" variant="caption" tone="muted">
                  --primitive-blue-600 (#2563eb)
                </Typography>
              </div>
            </div>

            <div className="rounded-md border border-accent-border bg-accent p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Badge variant="primary">Tier 2</Badge>
                <Typography as="span" variant="caption" tone="primary" tabular>
                  {semCount} tokens
                </Typography>
              </div>
              <Typography as="h3" variant="h3">
                Semantic Tokens
              </Typography>
              <Typography as="p" variant="body" tone="secondary">
                Purpose-driven aliases aligned 1-to-1 with shadcn/ui variables (--primary, --background, --border, --type-h1-size).
              </Typography>
              <div className="flex items-center gap-2 pt-1">
                <span className="inline-block h-4 w-4 rounded-sm border border-border" style={{ background: "var(--primary)" }} />
                <Typography as="span" variant="caption" tone="primary">
                  --primary &rarr; --primitive-blue-600
                </Typography>
              </div>
            </div>

            <div className="rounded-md border border-border bg-subtle p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Badge variant="ink">Tier 3</Badge>
                <Typography as="span" variant="caption" tone="muted" tabular>
                  {cmpTokCount} tokens
                </Typography>
              </div>
              <Typography as="h3" variant="h3">
                Component Tokens
              </Typography>
              <Typography as="p" variant="body" tone="secondary">
                Scoped bindings for Button, Select, Tabs, ToggleGroup, Badge, Sheet, and BlueprintMatrix aliasing strictly to Tier 2.
              </Typography>
              <div className="flex items-center gap-2 pt-1">
                <span className="inline-block h-4 w-4 rounded-sm border border-border" style={{ background: "var(--btn-primary-bg)" }} />
                <Typography as="span" variant="caption" tone="muted">
                  --btn-primary-bg &rarr; --primary
                </Typography>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 9-Primitive Ontology Grid */}
      <Card>
        <CardHeader>
          <Typography as="h2" variant="h2">
            9-Primitive Design System Ontology
          </Typography>
          <Typography as="p" variant="caption" weight="regular" tone="muted">
            Rendered live from design-system-ontology.json — every layer connects together so designers and AI agents share one source of truth.
          </Typography>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {ninePrimitives.map((item, idx) => (
              <button
                key={item.name}
                type="button"
                onClick={() => onNavigate(item.page)}
                className="text-left rounded-md border border-border bg-card p-4 flex flex-col gap-2 cursor-pointer transition-colors hover-accent"
              >
                <div className="flex items-center justify-between gap-2">
                  <Typography as="span" variant="body" weight="semibold">
                    {idx + 1}. {item.name}
                  </Typography>
                  <Badge variant="primary" className="num-cell">
                    {item.count}
                  </Badge>
                </div>
                <Typography as="p" variant="caption" weight="regular" tone="secondary">
                  {item.desc}
                </Typography>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
