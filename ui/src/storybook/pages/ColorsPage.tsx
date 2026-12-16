import React, { useMemo, useState } from "react";
import { ONTOLOGY, isColorValue, resolveTokenChain } from "../ontology";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Typography } from "@/components/ui/typography";

interface ColorsPageProps {
  onCopy: (label: string) => void;
}

const PRIMITIVE_FAMILIES: { id: string; label: string; match: (key: string) => boolean }[] = [
  { id: "blue", label: "Primary Blue (Brand)", match: (k) => k.includes(".blue.") },
  { id: "zinc", label: "Neutral Zinc & Surfaces", match: (k) => k.includes(".zinc.") || k.includes(".white") },
  { id: "emerald", label: "Success / Physical (Emerald)", match: (k) => k.includes(".emerald.") },
  { id: "amber", label: "Warning / Peak (Amber)", match: (k) => k.includes(".amber.") },
  { id: "red", label: "Destructive / Fail Point (Red)", match: (k) => k.includes(".red.") },
  { id: "teal", label: "Actor Dot Accent (Teal)", match: (k) => k.includes(".teal.") },
];

export const ColorsPage: React.FC<ColorsPageProps> = ({ onCopy }) => {
  const [tier, setTier] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const q = search.trim().toLowerCase();

  const primColors = ONTOLOGY.tokens.primitive.color;
  const semColors = ONTOLOGY.tokens.semantic.color;
  const cmpColors = useMemo(() => {
    return Object.entries(ONTOLOGY.tokens.component)
      .map(([key, tok]) => ({ key, tok, resolved: resolveTokenChain(key) }))
      .filter(({ resolved }) => isColorValue(resolved.resolvedValue));
  }, []);

  const copyToken = (cssVar: string, val?: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`var(${cssVar})`).catch(() => {});
    }
    onCopy(`Copied var(${cssVar})${val ? ` (${val})` : ""}`);
  };

  const matchQuery = (...fields: string[]) =>
    !q || fields.some((f) => f.toLowerCase().includes(q));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <Typography as="h1" variant="h1">
            Color Tokens (3-Tier)
          </Typography>
          <Typography as="p" variant="caption" weight="regular" tone="muted">
            Click any swatch to copy its CSS variable. Raw hex values exist exclusively in Tier 1 Primitives.
          </Typography>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-full sm:w-56">
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search token or hex..."
              aria-label="Search color tokens"
            />
          </div>
          <ToggleGroup
            type="single"
            value={tier}
            onValueChange={(v) => {
              if (v) setTier(v);
            }}
            aria-label="Filter token tier"
          >
            <ToggleGroupItem value="all">All Tiers</ToggleGroupItem>
            <ToggleGroupItem value="primitive">1. Primitive</ToggleGroupItem>
            <ToggleGroupItem value="semantic">2. Semantic</ToggleGroupItem>
            <ToggleGroupItem value="component">3. Component</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {/* TIER 1: PRIMITIVE COLOR SWATCHES */}
      {(tier === "all" || tier === "primitive") && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Badge variant="neutral">Tier 1</Badge>
              <Typography as="h2" variant="h2">
                Primitive Color Palette
              </Typography>
            </div>
            <Typography as="p" variant="caption" weight="regular" tone="muted">
              Foundational hex values — referenced only by Semantic tokens, never applied directly on UI components.
            </Typography>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            {PRIMITIVE_FAMILIES.map((fam) => {
              const entries = Object.entries(primColors).filter(
                ([k, v]) => fam.match(k) && matchQuery(k, v.cssVar, v.value, v.role),
              );
              if (!entries.length) return null;
              return (
                <div key={fam.id} className="flex flex-col gap-3">
                  <Typography as="h3" variant="h3">
                    {fam.label}
                  </Typography>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {entries.map(([key, tok]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => copyToken(tok.cssVar, tok.value)}
                        className="text-left rounded-md border border-border bg-card overflow-hidden cursor-pointer transition-colors hover-accent"
                      >
                        <div
                          className="h-16 w-full border-b border-border"
                          style={{ background: tok.value }}
                        />
                        <div className="p-3 flex flex-col gap-1">
                          <div className="flex items-center justify-between gap-2">
                            <Typography as="span" variant="caption" weight="bold">
                              {tok.cssVar}
                            </Typography>
                            <Typography as="span" variant="caption" weight="medium" tone="muted" tabular>
                              {tok.value}
                            </Typography>
                          </div>
                          <Typography as="span" variant="caption" weight="regular" tone="secondary">
                            {tok.role}
                          </Typography>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* TIER 2: SEMANTIC COLOR TOKENS */}
      {(tier === "all" || tier === "semantic") && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Badge variant="primary">Tier 2</Badge>
              <Typography as="h2" variant="h2">
                Semantic Color Aliases (shadcn/ui &amp; Blueprint)
              </Typography>
            </div>
            <Typography as="p" variant="caption" weight="regular" tone="muted">
              Intent-driven aliases pointing strictly to Tier 1 Primitives. Includes surface, ink, Primary Blue, status, 3 boundary lines, and actor dots.
            </Typography>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {Object.entries(semColors)
                .filter(([k, tok]) => {
                  const res = resolveTokenChain(k);
                  return matchQuery(k, tok.cssVar, tok.aliasOf, tok.usage, res.resolvedValue);
                })
                .map(([key, tok]) => {
                  const res = resolveTokenChain(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => copyToken(tok.cssVar, res.resolvedValue)}
                      className="text-left rounded-md border border-border bg-card p-3 flex items-start gap-3 cursor-pointer transition-colors hover-accent"
                    >
                      <span
                        className="mt-0.5 h-10 w-10 shrink-0 rounded-md border border-border"
                        style={{ background: res.resolvedValue }}
                      />
                      <div className="min-w-0 flex-1 flex flex-col gap-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <Typography as="span" variant="caption" weight="bold">
                            {tok.cssVar}
                          </Typography>
                          <Typography as="span" variant="caption" weight="medium" tone="muted" tabular>
                            {res.resolvedValue}
                          </Typography>
                        </div>
                        <Typography as="span" variant="caption" weight="medium" tone="primary">
                          alias &rarr; {tok.aliasOf}
                        </Typography>
                        <Typography as="span" variant="caption" weight="regular" tone="secondary">
                          {tok.usage}
                        </Typography>
                      </div>
                    </button>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* TIER 3: COMPONENT-SPECIFIC COLOR TOKENS */}
      {(tier === "all" || tier === "component") && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Badge variant="ink">Tier 3</Badge>
              <Typography as="h2" variant="h2">
                Component-Specific Color Tokens
              </Typography>
            </div>
            <Typography as="p" variant="caption" weight="regular" tone="muted">
              Scoped per component — every token traces cleanly from Component &rarr; Semantic &rarr; Primitive.
            </Typography>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {cmpColors
                .filter(({ key, tok, resolved }) =>
                  matchQuery(key, tok.cssVar, tok.aliasOf, tok.component, resolved.resolvedValue),
                )
                .map(({ key, tok, resolved }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => copyToken(tok.cssVar, resolved.resolvedValue)}
                    className="text-left rounded-md border border-border bg-subtle p-3 flex items-center gap-3 cursor-pointer transition-colors hover-accent"
                  >
                    <span
                      className="h-9 w-9 shrink-0 rounded-md border border-border"
                      style={{ background: resolved.resolvedValue }}
                    />
                    <div className="min-w-0 flex-1 flex flex-col gap-1">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <Typography as="span" variant="caption" weight="bold">
                          {tok.cssVar}
                        </Typography>
                        <Badge variant="neutral">{tok.component.replace("dso:", "")}</Badge>
                      </div>
                      <Typography as="span" variant="caption" weight="regular" tone="secondary">
                        {resolved.aliasChain.join(" → ")} ({resolved.resolvedValue})
                      </Typography>
                    </div>
                  </button>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
