import React from "react";
import type { BlueprintLocaleData } from "@/lib/types";
import type { UiStrings } from "@/lib/i18n";
import { findStageByLabel } from "@/lib/helpers";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { SvgIcon } from "./SvgIcon";

interface BottlenecksTabProps {
  data: BlueprintLocaleData;
  t: UiStrings;
  onJumpToStage: (stageId: number | string) => void;
}

export const BottlenecksTab: React.FC<BottlenecksTabProps> = ({
  data,
  t,
  onJumpToStage,
}) => {
  const stages = data.stages || [];
  const opStages = stages.filter((st) => !st.isStayPhase);
  const maxVal = Math.max(
    1,
    ...opStages.map((st) => Math.max(Number(st.maxOff) || 0, Number(st.maxPeak) || 0)),
  );
  const scale = maxVal * 1.08;
  const offLabel = data.offPeakLabel || t.defaultOffPeak;
  const peakLabel = data.peakLabel || t.defaultPeak;
  const failPoints = data.failPoints || [];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-7">
        <CardHeader>
          <Typography as="h2" variant="h2">
            {t.timeTitle}
          </Typography>
          <Typography as="p" variant="caption" weight="regular" tone="muted">
            {t.timeSubPrefix} {offLabel} {t.timeSubAnd} {peakLabel}.
          </Typography>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {opStages.map((s) => {
            const offPct = Math.min(100, ((Number(s.maxOff) || 0) / scale) * 100);
            const peakPct = Math.min(100, ((Number(s.maxPeak) || 0) / scale) * 100);
            return (
              <div key={String(s.id)} className="flex flex-col gap-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Typography as="span" variant="body" weight="semibold">
                      {s.name}
                    </Typography>
                    {s.isBottleneck && <Badge variant="destructive">{t.bottleneckBadge}</Badge>}
                  </div>
                  <Typography as="span" variant="caption" weight="regular" tone="muted" tabular>
                    {offLabel}:{" "}
                    <Typography as="span" variant="caption" weight="bold" tone="default">
                      {s.timeOffPeak}
                    </Typography>{" "}
                    · {peakLabel}:{" "}
                    <Typography
                      as="span"
                      variant="caption"
                      weight="bold"
                      tone={s.isBottleneck ? "destructive" : "default"}
                    >
                      {s.timePeak}
                    </Typography>
                  </Typography>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${offPct}%` }}
                  />
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-warning"
                    style={{ width: `${peakPct}%` }}
                  />
                </div>
              </div>
            );
          })}

          {data.stayPhaseNote && (
            <Typography as="p" variant="caption" weight="regular" tone="muted">
              {data.stayPhaseNote}
            </Typography>
          )}

          <div className="flex flex-wrap items-center gap-4 border-t border-border pt-3">
            <Typography
              as="span"
              variant="caption"
              weight="regular"
              tone="muted"
              className="inline-flex items-center gap-2"
            >
              <span className="inline-block h-2 w-2 rounded-sm bg-primary" aria-hidden="true" />
              <span>{offLabel}</span>
            </Typography>
            <Typography
              as="span"
              variant="caption"
              weight="regular"
              tone="muted"
              className="inline-flex items-center gap-2"
            >
              <span className="inline-block h-2 w-2 rounded-sm bg-warning" aria-hidden="true" />
              <span>
                {peakLabel}
                {data.peakDescription ? ` (${data.peakDescription})` : ""}
              </span>
            </Typography>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-5">
        <CardHeader>
          <Typography as="h2" variant="h2">
            {t.fpTitle}
          </Typography>
          <Typography as="p" variant="caption" weight="regular" tone="muted">
            {t.fpSubtitle}
          </Typography>
        </CardHeader>
        <CardContent className="flex flex-col divide-y divide-border">
          {failPoints.length ? (
            failPoints.map((fp, idx) => {
              const matched = findStageByLabel(stages, fp.stage);
              return (
                <div key={idx} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <Typography as="span" variant="body" weight="semibold">
                      {idx + 1}. {fp.title}
                    </Typography>
                    {matched ? (
                      <Button
                        variant="link"
                        size="inline"
                        onClick={() => onJumpToStage(matched.id)}
                        className="no-print"
                      >
                        <span>{fp.stage}</span>
                        <SvgIcon name="arrow-right" />
                      </Button>
                    ) : (
                      <Badge variant="primary">{fp.stage}</Badge>
                    )}
                  </div>
                  <Typography as="p" variant="body" tone="secondary">
                    <Typography as="span" variant="body" weight="bold" tone="default">
                      {t.impactLabel}
                    </Typography>{" "}
                    {fp.impact}
                  </Typography>
                  <Typography as="p" variant="body" tone="secondary">
                    <Typography as="span" variant="body" weight="bold" tone="success">
                      {t.fixLabel}
                    </Typography>{" "}
                    {fp.fix}
                  </Typography>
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
  );
};
