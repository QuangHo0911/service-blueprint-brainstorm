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
              <div key={String(s.id)} className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="flex flex-wrap items-center gap-2 text-body font-semibold text-foreground">
                    <span>{s.name}</span>
                    {s.isBottleneck && <Badge variant="destructive">{t.bottleneckBadge}</Badge>}
                  </span>
                  <span className="text-caption text-muted-foreground num-cell">
                    {offLabel}: <strong className="text-foreground">{s.timeOffPeak}</strong> ·{" "}
                    {peakLabel}:{" "}
                    <strong className={s.isBottleneck ? "text-destructive" : "text-foreground"}>
                      {s.timePeak}
                    </strong>
                  </span>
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

          <div className="flex flex-wrap items-center gap-4 border-t border-border pt-3 text-caption text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-primary" />
              <span>{offLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-warning" />
              <span>
                {peakLabel}
                {data.peakDescription ? ` (${data.peakDescription})` : ""}
              </span>
            </span>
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
                    <span className="text-body font-semibold text-foreground">
                      {idx + 1}. {fp.title}
                    </span>
                    {matched ? (
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => onJumpToStage(matched.id)}
                        className="h-auto px-1.5 py-0.5 text-caption no-print"
                      >
                        <span>{fp.stage}</span>
                        <SvgIcon name="arrow-right" />
                      </Button>
                    ) : (
                      <Badge variant="primary">{fp.stage}</Badge>
                    )}
                  </div>
                  <p className="m-0 text-body text-secondary-foreground">
                    <strong className="text-foreground">{t.impactLabel}</strong> {fp.impact}
                  </p>
                  <p className="m-0 text-body text-secondary-foreground">
                    <strong className="text-success">{t.fixLabel}</strong> {fp.fix}
                  </p>
                </div>
              );
            })
          ) : (
            <div className="py-4 text-body text-muted-foreground">{t.emptySection}</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
