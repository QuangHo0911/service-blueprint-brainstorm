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
            <Table>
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
                      <TableCell data-label={t.scCols[0] || ""} className="font-semibold">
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
                  <div key={idx} className="flex flex-col gap-1.5 py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {matched ? (
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => onJumpToStage(matched.id)}
                          className="h-auto px-0 text-caption no-print"
                        >
                          <span>{v.stage}</span>
                          <SvgIcon name="arrow-right" />
                        </Button>
                      ) : (
                        <Badge variant="ink">{v.stage}</Badge>
                      )}
                      {v.cadence && (
                        <span className="text-caption text-muted-foreground num-cell">{v.cadence}</span>
                      )}
                    </div>
                    <p className="m-0 text-body text-secondary-foreground">
                      <strong className="text-foreground">{t.valSignal}</strong> {v.dropOffSignal}
                    </p>
                    <p className="m-0 text-body text-secondary-foreground">
                      <strong className="text-foreground">{t.valQuestion}</strong>{" "}
                      {v.researchQuestion}
                    </p>
                    {v.method && (
                      <p className="m-0 text-caption text-muted-foreground">
                        <strong>{t.valMethod}</strong> {v.method}
                      </p>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="py-4 text-body text-muted-foreground">{t.emptySection}</div>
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {recStages.length ? (
              recStages.map((s) => {
                const rp = s.recoveryPlaybook!;
                return (
                  <div
                    key={String(s.id)}
                    className="flex flex-col gap-2 rounded-md border border-border bg-subtle p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => onJumpToStage(s.id)}
                        className="h-auto px-0 text-body no-print"
                      >
                        <span>
                          {s.code} · {cleanStageTitle(s.name)}
                        </span>
                        <SvgIcon name="arrow-right" />
                      </Button>
                      <Badge variant="destructive">{rp.sla}</Badge>
                    </div>
                    <p className="m-0 text-body text-secondary-foreground">
                      <strong className="text-foreground">{t.recTrigger}</strong> {rp.trigger}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-body">
                      <strong className="text-foreground">{t.recOwner}</strong>
                      <Badge variant="neutral">
                        <span
                          className={`actor-dot ${actorDotClass(rp.owner, actors)}`}
                          aria-hidden="true"
                        />
                        <span>{rp.owner}</span>
                      </Badge>
                    </div>
                    <p className="m-0 text-body text-secondary-foreground">
                      <strong className="text-foreground">{t.recAction}</strong> {rp.action}
                    </p>
                    {rp.compensation && (
                      <p className="m-0 text-body text-secondary-foreground">
                        <strong className="text-foreground">{t.recComp}</strong> {rp.compensation}
                      </p>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-body text-muted-foreground">{t.emptySection}</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
