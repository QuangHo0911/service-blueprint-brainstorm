import React, { useState } from "react";
import {
  ONTOLOGY,
  isColorValue,
  resolveTokenChain,
  type OntologySlotUsage,
} from "../ontology";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Typography } from "@/components/ui/typography";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { SvgIcon } from "@/components/blueprint/SvgIcon";

export const ArchitecturePage: React.FC = () => {
  const [screenFilter, setScreenFilter] = useState<string>("all");
  const [selectedUsage, setSelectedUsage] = useState<OntologySlotUsage | null>(null);

  const screenMap = Object.fromEntries(ONTOLOGY.screens.map((s) => [s.id, s]));
  const cmpMap = Object.fromEntries(ONTOLOGY.components.map((c) => [c.id, c]));
  const slotMap = Object.fromEntries(ONTOLOGY.slots.map((s) => [s.id, s]));
  const patMap = Object.fromEntries(ONTOLOGY.patterns.map((p) => [p.id, p]));
  const ruleMap = Object.fromEntries(ONTOLOGY.rules.map((r) => [r.id, r]));
  const flowMap = Object.fromEntries(ONTOLOGY.flows.map((f) => [f.id, f]));
  const gateMap = Object.fromEntries(ONTOLOGY.gates.map((g) => [g.id, g]));
  const rulingMap = Object.fromEntries(ONTOLOGY.rulings.map((r) => [r.id, r]));
  const usageMap = Object.fromEntries(ONTOLOGY.slotUsages.map((u) => [u.id, u]));

  const visiblePatterns = ONTOLOGY.patterns.filter(
    (p) => screenFilter === "all" || p.screen === screenFilter,
  );

  const activeGate = selectedUsage ? gateMap[selectedUsage.gate] : null;
  const activeRuling = selectedUsage ? rulingMap[selectedUsage.ruling] : null;
  const activeFlow = selectedUsage ? flowMap[selectedUsage.flow.flowId] : null;
  const activeSlot = selectedUsage ? slotMap[selectedUsage.slot] : null;
  const activePat = selectedUsage ? patMap[selectedUsage.pattern] : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Typography as="h1" variant="h1">
          Screens, Patterns, Slots &amp; Hierarchy
        </Typography>
        <Typography as="p" variant="caption" weight="regular" tone="muted">
          Visual map of every Screen, Pattern, typed Slot, and sibling Hierarchy rank. Click any bound Slot Usage to inspect all 9 ontology dimensions in the slide-over Sheet.
        </Typography>

        <div className="flex flex-wrap">
          <ToggleGroup
            type="single"
            value={screenFilter}
            onValueChange={(v) => {
              if (v) setScreenFilter(v);
            }}
            aria-label="Filter by screen"
            className="flex-wrap"
          >
            <ToggleGroupItem value="all">All Screens ({ONTOLOGY.screens.length})</ToggleGroupItem>
            {ONTOLOGY.screens.map((scr) => (
              <ToggleGroupItem key={scr.id} value={scr.id}>
                {scr.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      {/* Patterns & Nested Slots */}
      <div className="flex flex-col gap-5">
        {visiblePatterns.map((pat) => {
          const scr = screenMap[pat.screen];
          const patSlots = ONTOLOGY.slots.filter((sl) => sl.pattern === pat.id);
          return (
            <Card key={pat.id}>
              <CardHeader className="border-b border-border pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary">{scr?.label || pat.screen}</Badge>
                  <Badge variant="neutral">{scr?.route || ""}</Badge>
                </div>
                <Typography as="h2" variant="h2">
                  {pat.label}
                </Typography>
                <Typography as="p" variant="body" tone="secondary">
                  {pat.description}
                </Typography>
              </CardHeader>

              <CardContent className="pt-5 flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {patSlots.map((slot) => {
                    const usages = ONTOLOGY.slotUsages.filter((u) => u.slot === slot.id);
                    const hierarchy = ONTOLOGY.hierarchies.find((h) => h.slot === slot.id);

                    return (
                      <div
                        key={slot.id}
                        className="rounded-md border border-border bg-subtle p-4 flex flex-col gap-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Typography as="h3" variant="h3">
                            {slot.label}
                          </Typography>
                          <Badge variant="neutral" className="num-cell">
                            Max {slot.maxItems} items
                          </Badge>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <Typography as="span" variant="caption" tone="muted">
                            Allowed Components
                          </Typography>
                          <div className="flex flex-wrap gap-1.5">
                            {slot.allowedComponents.map((cid) => (
                              <Badge key={cid} variant="primary">
                                {cmpMap[cid]?.label || cid}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {hierarchy && (
                          <div className="flex flex-col gap-1.5 rounded-sm border border-border bg-card p-3">
                            <Typography as="span" variant="caption" tone="primary">
                              Sibling Priority Hierarchy
                            </Typography>
                            <Typography as="p" variant="caption" weight="regular" tone="secondary">
                              {hierarchy.rationale}
                            </Typography>
                            <div className="flex flex-col gap-1.5 pt-1">
                              {hierarchy.order.map((ord) => {
                                const u = usageMap[ord.usageId];
                                return (
                                  <button
                                    key={ord.usageId}
                                    type="button"
                                    onClick={() => u && setSelectedUsage(u)}
                                    className="flex items-center justify-between gap-2 rounded-sm border border-border bg-subtle px-2.5 py-1.5 text-left cursor-pointer transition-colors hover-accent"
                                  >
                                    <span className="inline-flex items-center gap-2">
                                      <Badge variant={ord.rank === 1 ? "primary" : "neutral"} className="num-cell">
                                        #{ord.rank}
                                      </Badge>
                                      <Typography as="span" variant="caption" weight="bold">
                                        {ord.usageId.replace("usage:", "")}
                                      </Typography>
                                      {u && (
                                        <Typography as="span" variant="caption" weight="regular" tone="muted">
                                          ({cmpMap[u.component]?.label})
                                        </Typography>
                                      )}
                                    </span>
                                    <Badge variant="chip">{ord.emphasis}</Badge>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {!hierarchy && usages.length > 0 && (
                          <div className="flex flex-col gap-1.5">
                            <Typography as="span" variant="caption" tone="muted">
                              Bound Usages (Click to inspect all 9 layers)
                            </Typography>
                            <div className="flex flex-wrap gap-1.5">
                              {usages.map((u) => (
                                <Button
                                  key={u.id}
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedUsage(u)}
                                >
                                  <span>{u.id.replace("usage:", "")}</span>
                                  <SvgIcon name="arrow-right" />
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 9-Layer Slot Usage Inspector Sheet */}
      <Sheet open={Boolean(selectedUsage)} onOpenChange={(o) => !o && setSelectedUsage(null)}>
        <SheetContent>
          {selectedUsage && (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-border p-[var(--sheet-pad)]">
                <div className="flex flex-col gap-1">
                  <Badge variant="primary" className="self-start">
                    9-Layer Ontology Inspector
                  </Badge>
                  <SheetTitle className="m-0 text-h3 font-bold text-foreground">
                    {selectedUsage.id.replace("usage:", "")}
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Full 9-primitive ontology specification for this UI element
                  </SheetDescription>
                </div>
                <SheetClose asChild>
                  <Button variant="outline" size="icon" aria-label="Close inspector">
                    <SvgIcon name="x" />
                  </Button>
                </SheetClose>
              </div>

              <div className="flex-1 overflow-y-auto p-[var(--sheet-pad)] flex flex-col gap-5">
                {/* 1. Component */}
                <section className="flex flex-col gap-1.5">
                  <Typography as="span" variant="caption" tone="primary">
                    1. Component
                  </Typography>
                  <div className="flex flex-wrap items-center gap-2">
                    <Typography as="span" variant="h3">
                      {cmpMap[selectedUsage.component]?.label || selectedUsage.component}
                    </Typography>
                    <Badge variant="neutral">
                      {cmpMap[selectedUsage.component]?.source || "shadcn/ui"}
                    </Badge>
                  </div>
                  <Typography as="p" variant="caption" weight="regular" tone="muted">
                    {cmpMap[selectedUsage.component]?.a11y}
                  </Typography>
                </section>

                {/* 2. Tokens */}
                <section className="flex flex-col gap-2 border-t border-border pt-4">
                  <Typography as="span" variant="caption" tone="primary">
                    2. Bound Tokens (Color · Radius · Spacing)
                  </Typography>
                  {(["color", "radius", "spacing"] as const).map((axis) => (
                    <div key={axis} className="flex flex-col gap-1">
                      <Typography as="span" variant="caption" tone="muted" className="uppercase">
                        {axis}
                      </Typography>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedUsage.token[axis].map((tid) => {
                          const res = resolveTokenChain(tid);
                          return (
                            <Badge key={tid} variant="chip">
                              {isColorValue(res.resolvedValue) && (
                                <span
                                  className="inline-block h-2.5 w-2.5 rounded-full border border-border"
                                  style={{ background: res.resolvedValue }}
                                />
                              )}
                              <span>
                                {res.cssVar} ({res.resolvedValue})
                              </span>
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </section>

                {/* 3 & 4. Slot & Pattern */}
                <section className="flex flex-col gap-1.5 border-t border-border pt-4">
                  <Typography as="span" variant="caption" tone="primary">
                    3 &amp; 4. Slot, Pattern &amp; Screen
                  </Typography>
                  <Typography as="p" variant="body">
                    Slot: <strong>{activeSlot?.label}</strong> &middot; Pattern:{" "}
                    <strong>{activePat?.label}</strong> &middot; Screen:{" "}
                    <strong>{activeSlot ? screenMap[activeSlot.screen]?.label : ""}</strong>
                  </Typography>
                </section>

                {/* 5. Rules */}
                <section className="flex flex-col gap-2 border-t border-border pt-4">
                  <Typography as="span" variant="caption" tone="primary">
                    5. Enforced Rules ({selectedUsage.rules.length})
                  </Typography>
                  {selectedUsage.rules.map((rid) => (
                    <div key={rid} className="rounded-sm border border-border bg-subtle p-2.5">
                      <Typography as="div" variant="caption" weight="bold">
                        {ruleMap[rid]?.label || rid}
                      </Typography>
                      <Typography as="p" variant="caption" weight="regular" tone="secondary">
                        {ruleMap[rid]?.description}
                      </Typography>
                    </div>
                  ))}
                </section>

                {/* 6. Hierarchy */}
                <section className="flex flex-col gap-1.5 border-t border-border pt-4">
                  <Typography as="span" variant="caption" tone="primary">
                    6. Hierarchy Priority
                  </Typography>
                  <div className="flex items-center gap-2">
                    <Badge variant="primary" className="num-cell">
                      Rank #{selectedUsage.hierarchy.rank}
                    </Badge>
                    <Typography as="span" variant="caption" tone="secondary">
                      in {selectedUsage.hierarchy.hierarchyId}
                    </Typography>
                  </div>
                </section>

                {/* 7. Flow */}
                {activeFlow && (
                  <section className="flex flex-col gap-1.5 border-t border-border pt-4">
                    <Typography as="span" variant="caption" tone="primary">
                      7. User Flow (Step {selectedUsage.flow.step})
                    </Typography>
                    <Typography as="div" variant="body" weight="semibold">
                      {activeFlow.label}
                    </Typography>
                    <Typography as="p" variant="caption" weight="regular" tone="secondary">
                      End Goal: {activeFlow.endGoal}
                    </Typography>
                  </section>
                )}

                {/* 8. Gate */}
                {activeGate && (
                  <section className="flex flex-col gap-2 border-t border-border pt-4">
                    <Typography as="span" variant="caption" tone="primary">
                      8. Runtime, Permission &amp; State Gate
                    </Typography>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Typography as="span" variant="caption" tone="muted">
                        Permissions:
                      </Typography>
                      {activeGate.permissions.map((perm) => (
                        <Badge key={perm} variant="neutral">
                          {perm}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex flex-col gap-1">
                      {Object.entries(activeGate.componentStates).map(([st, desc]) => (
                        <div key={st} className="text-caption text-secondary-foreground">
                          <strong className="text-foreground capitalize">{st}:</strong> {desc}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 9. Ruling */}
                {activeRuling && (
                  <section className="flex flex-col gap-1.5 border-t border-border pt-4">
                    <Typography as="span" variant="caption" tone="primary">
                      9. Governing Decision Ruling
                    </Typography>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="ink">{activeRuling.id}</Badge>
                      <Typography as="span" variant="caption" tone="muted">
                        {activeRuling.decidedBy} &middot; {activeRuling.decidedAt}
                      </Typography>
                    </div>
                    <Typography as="div" variant="body" weight="semibold">
                      {activeRuling.title}
                    </Typography>
                    <Typography as="p" variant="caption" weight="regular" tone="secondary">
                      {activeRuling.rationale}
                    </Typography>
                  </section>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};
