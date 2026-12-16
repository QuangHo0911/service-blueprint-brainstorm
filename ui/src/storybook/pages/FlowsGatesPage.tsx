import React from "react";
import { ONTOLOGY } from "../ontology";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const FlowsGatesPage: React.FC = () => {
  const screenMap = Object.fromEntries(ONTOLOGY.screens.map((s) => [s.id, s]));
  const usageMap = Object.fromEntries(ONTOLOGY.slotUsages.map((u) => [u.id, u]));
  const cmpMap = Object.fromEntries(ONTOLOGY.components.map((c) => [c.id, c]));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Typography as="h1" variant="h1">
          User Flows &amp; State Gates
        </Typography>
        <Typography as="p" variant="caption" weight="regular" tone="muted">
          How components move users toward end goals (Flows) and under which permissions, record statuses, and UI states each control activates (Gates).
        </Typography>
      </div>

      {/* Flows Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant="primary">Flows ({ONTOLOGY.flows.length})</Badge>
            <Typography as="h2" variant="h2">
              Interaction Journeys
            </Typography>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {ONTOLOGY.flows.map((flow) => (
            <div
              key={flow.id}
              className="rounded-md border border-border bg-subtle p-4 flex flex-col gap-3"
            >
              <div className="flex flex-col gap-1">
                <Typography as="h3" variant="h3">
                  {flow.label}
                </Typography>
                <Typography as="p" variant="caption" weight="regular" tone="secondary">
                  <strong>End Goal:</strong> {flow.endGoal}
                </Typography>
              </div>

              <ol className="m-0 list-none p-0 flex flex-col gap-2">
                {flow.steps.map((st) => {
                  const scr = screenMap[st.screen];
                  const usage = usageMap[st.triggerUsageId];
                  const cmp = usage ? cmpMap[usage.component] : undefined;
                  return (
                    <li
                      key={`${flow.id}-${st.step}`}
                      className="rounded-sm border border-border bg-card p-3 flex flex-col gap-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="primary" className="num-cell">
                          Step {st.step}
                        </Badge>
                        <Badge variant="neutral">{scr?.label || st.screen}</Badge>
                        {cmp && <Badge variant="chip">{cmp.label}</Badge>}
                      </div>
                      <Typography as="p" variant="caption" weight="regular" tone="secondary">
                        {st.outcome}
                      </Typography>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Gates Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant="ink">Gates ({ONTOLOGY.gates.length})</Badge>
            <Typography as="h2" variant="h2">
              Permissions, Record Status &amp; Component States
            </Typography>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {ONTOLOGY.gates.map((gate) => (
            <div
              key={gate.id}
              className="rounded-md border border-border bg-subtle p-4 flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Typography as="h3" variant="h3">
                  {gate.id.replace("gate:", "").replace(/-/g, " ")}
                </Typography>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Typography as="span" variant="caption" tone="muted">
                    Permissions:
                  </Typography>
                  {gate.permissions.map((perm) => (
                    <Badge key={perm} variant="primary">
                      {perm}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Typography as="span" variant="caption" tone="muted">
                  Record Preconditions:
                </Typography>
                {Object.entries(gate.recordStatus).map(([k, v]) => (
                  <Badge key={k} variant="neutral">
                    {k}: {String(v)}
                  </Badge>
                ))}
              </div>

              <div className="rounded-sm border border-border bg-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Component State</TableHead>
                      <TableHead>Expected UI Behavior</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(gate.componentStates).map(([st, desc]) => (
                      <TableRow key={st}>
                        <TableCell data-label="State" className="w-36 font-semibold capitalize">
                          <Badge
                            variant={
                              st === "error"
                                ? "destructive"
                                : st === "default"
                                  ? "primary"
                                  : "neutral"
                            }
                          >
                            {st}
                          </Badge>
                        </TableCell>
                        <TableCell data-label="Behavior" className="text-secondary-foreground">
                          {desc}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
