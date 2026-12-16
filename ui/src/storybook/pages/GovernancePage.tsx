import React from "react";
import { ONTOLOGY } from "../ontology";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";

export const GovernancePage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Typography as="h1" variant="h1">
          Rules &amp; Design Rulings
        </Typography>
        <Typography as="p" variant="caption" weight="regular" tone="muted">
          Hard rules enforced automatically by DS-01..DS-08 on every blueprint build, plus the auditable Decision Log recording who changed what and why.
        </Typography>
      </div>

      {/* Rules */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant="destructive">Hard Rules ({ONTOLOGY.rules.length})</Badge>
            <Typography as="h2" variant="h2">
              Design System Constraints
            </Typography>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {ONTOLOGY.rules.map((rule, idx) => (
            <div
              key={rule.id}
              className="rounded-md border border-border bg-subtle p-4 flex flex-col gap-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Typography as="span" variant="body" weight="semibold">
                  {idx + 1}. {rule.label}
                </Typography>
                <Badge variant="destructive" className="uppercase">
                  {rule.severity}
                </Badge>
              </div>
              <Typography as="p" variant="caption" weight="regular" tone="secondary">
                {rule.description}
              </Typography>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Rulings Timeline */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant="primary">Rulings ({ONTOLOGY.rulings.length})</Badge>
            <Typography as="h2" variant="h2">
              Architecture &amp; Design Decision Log
            </Typography>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col divide-y divide-border">
          {ONTOLOGY.rulings.map((ruling) => (
            <div key={ruling.id} className="flex flex-col gap-2.5 py-5 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="ink">{ruling.id}</Badge>
                  <Badge variant="primary">{ruling.scope}</Badge>
                </div>
                <Typography as="span" variant="caption" weight="medium" tone="muted" tabular>
                  Decided by {ruling.decidedBy} · {ruling.decidedAt}
                </Typography>
              </div>
              <Typography as="h3" variant="h3">
                {ruling.title}
              </Typography>
              <Typography as="p" variant="body" tone="secondary">
                {ruling.rationale}
              </Typography>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <Typography as="span" variant="caption" tone="muted">
                  Supersedes:
                </Typography>
                {ruling.supersedes.map((oldRule) => (
                  <Badge key={oldRule} variant="neutral" className="line-through">
                    {oldRule}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
