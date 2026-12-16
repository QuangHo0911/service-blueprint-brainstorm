import React from "react";
import type { BlueprintLocaleData } from "@/lib/types";
import type { UiStrings } from "@/lib/i18n";
import { cleanStageTitle } from "@/lib/i18n";
import { actorDotClass, findStageByLabel } from "@/lib/helpers";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SvgIcon } from "./SvgIcon";

interface ScorecardTabProps {
  data: BlueprintLocaleData;
  t: UiStrings;
  onJumpToStage: (stageId: number | string) => void;
}

export const ScorecardTab: React.FC<ScorecardTabProps> = ({
  data,
  t,
  onJumpToStage,
}) => {
  const stages = data.stages || [];
  const actors = data.actors || [];
  const scRows = data.cxScorecard || [];
  const valRows = data.validationPlan || [];
  const recStages = stages.filter((st) => Boolean(st.recoveryPlaybook));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <Typography as="h2" variant="h2">
              {t.scTitle}
            </Typography>
            <Typography as="p" variant="caption" weight="regular" tone="muted">
              {t.scSubtitle}
            </Typography>
          </CardHeader>
          <CardContent>
            <Table variant="scorecard">
              <TableHeader>
                <TableRow>
                  {t.scCols.map((c, idx) => (
                    <TableHead key={idx}>{c}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {scRows.length ? (
                  scRows.map((r, idx) => (
                    <TableRow key={idx}>
                      <TableCell data-label={t.scCols[0] || ""} className="font-[var(--fw-semibold)]">
                        {r.metric}
                      </TableCell>
                      <TableCell data-label={t.scCols[1] || ""}>
                        <Badge variant="chip">{r.category || "KPI"}</Badge>
                      </TableCell>
                      <TableCell
                        data-label={t.scCols[2] || ""}
                        className="text-secondary-foreground num-cell"
                      >
                        {r.baseline || "—"}
                      </TableCell>
                      <TableCell data-label={t.scCols[3] || ""}>
                        <Badge variant="success" className="num-cell">
                          {r.target}
                        </Badge>
                      </TableCell>
                      <TableCell
                        data-label={t.scCols[4] || ""}
                        className="text-secondary-foreground"
                      >
                        {r.cadence || "—"}
                      </TableCell>
                      <TableCell
                        data-label={t.scCols[5] || ""}
                        className="text-secondary-foreground"
                      >
                        {r.owner || "—"}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-muted-foreground">
                      {t.emptySection}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <Typography as="h2" variant="h2">
              {t.valTitle}
            </Typography>
            <Typography as="p" variant="caption" weight="regular" tone="muted">
              {t.valSubtitle}
            </Typography>
          </CardHeader>
          <CardContent className="flex flex-col divide-y divide-border">
            {valRows.length ? (
              valRows.map((v, idx) => {
                const matched = findStageByLabel(stages, v.stage);
                return (
                  <div key={idx} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {matched ? (
                        <Button
                          variant="link"
                          size="inline"
                          onClick={() => onJumpToStage(matched.id)}
                          className="no-print"
                        >
                          <span>{v.stage}</span>
                          <SvgIcon name="arrow-right" />
                        </Button>
                      ) : (
                        <Badge variant="ink">{v.stage}</Badge>
                      )}
                      {v.cadence && (
                        <Typography as="span" variant="caption" weight="regular" tone="muted" tabular>
                          {v.cadence}
                        </Typography>
                      )}
                    </div>
                    <Typography as="p" variant="body" tone="secondary">
                      <Typography as="span" variant="body" weight="bold" tone="default">
                        {t.valSignal}
                      </Typography>{" "}
                      {v.dropOffSignal}
                    </Typography>
                    <Typography as="p" variant="body" tone="secondary">
                      <Typography as="span" variant="body" weight="bold" tone="default">
                        {t.valQuestion}
                      </Typography>{" "}
                      {v.researchQuestion}
                    </Typography>
                    {v.method && (
                      <Typography as="p" variant="caption" weight="regular" tone="muted">
                        <Typography as="span" variant="caption" weight="bold" tone="muted">
                          {t.valMethod}
                        </Typography>{" "}
                        {v.method}
                      </Typography>
                    )}
                  </div>
                );
              })
            ) : (
              <Typography as="p" variant="body" tone="muted" className="py-4">
                {t.emptySection}
              </Typography>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <Typography as="h2" variant="h2">
            {t.recDirTitle}
          </Typography>
          <Typography as="p" variant="caption" weight="regular" tone="muted">
            {t.recDirSubtitle}
          </Typography>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {recStages.length ? (
              recStages.map((s) => {
                const rp = s.recoveryPlaybook!;
                return (
                  <div
                    key={String(s.id)}
                    className="flex flex-col gap-2 border-t border-border pt-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Button
                        variant="link"
                        size="inline"
                        onClick={() => onJumpToStage(s.id)}
                        className="no-print"
                      >
                        <Typography as="span" variant="body" weight="semibold" tone="primary">
                          {s.code} · {cleanStageTitle(s.name)}
                        </Typography>
                        <SvgIcon name="arrow-right" />
                      </Button>
                      <Badge variant="destructive">{rp.sla}</Badge>
                    </div>
                    <Typography as="p" variant="body" tone="secondary">
                      <Typography as="span" variant="body" weight="bold" tone="default">
                        {t.recTrigger}
                      </Typography>{" "}
                      {rp.trigger}
                    </Typography>
                    <div className="flex flex-wrap items-center gap-2">
                      <Typography as="span" variant="body" weight="bold" tone="default">
                        {t.recOwner}
                      </Typography>
                      <Badge variant="actor-dot" dotClassName={actorDotClass(rp.owner, actors)}>
                        <span>{rp.owner}</span>
                      </Badge>
                    </div>
                    <Typography as="p" variant="body" tone="secondary">
                      <Typography as="span" variant="body" weight="bold" tone="default">
                        {t.recAction}
                      </Typography>{" "}
                      {rp.action}
                    </Typography>
                    {rp.compensation && (
                      <Typography as="p" variant="body" tone="secondary">
                        <Typography as="span" variant="body" weight="bold" tone="default">
                          {t.recComp}
                        </Typography>{" "}
                        {rp.compensation}
                      </Typography>
                    )}
                  </div>
                );
              })
            ) : (
              <Typography as="p" variant="body" tone="muted">
                {t.emptySection}
              </Typography>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
