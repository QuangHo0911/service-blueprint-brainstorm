import React from "react";
import type { BlueprintStage } from "@/lib/types";
import type { UiStrings } from "@/lib/i18n";
import { cleanStageTitle } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";

interface EmotionSplineChartProps {
  stages: BlueprintStage[];
  selectedStageId: number | string;
  t: UiStrings;
  onSelectStage: (stageId: number | string) => void;
}

export const EmotionSplineChart: React.FC<EmotionSplineChartProps> = ({
  stages,
  selectedStageId,
  t,
  onSelectStage,
}) => {
  const count = stages.length;
  if (!count) return null;

  const vw = count * 200;
  const vh = 80;
  const yFor = (score: number | null | undefined) => {
    const clamped = Math.max(1, Math.min(5, Number(score) || 3));
    return 18 + ((5 - clamped) / 4) * 44;
  };

  const pts = stages.map((st, idx) => {
    const ySvg = yFor(st.emotion);
    return {
      stage: st,
      xPct: ((idx + 0.5) / count) * 100,
      xSvg: (idx + 0.5) * 200,
      ySvg,
      yPct: (ySvg / vh) * 100,
    };
  });

  let splinePath = "";
  pts.forEach((p, idx) => {
    if (idx === 0) {
      splinePath = `M ${p.xSvg} ${p.ySvg}`;
    } else {
      const prev = pts[idx - 1];
      const midX = (prev.xSvg + p.xSvg) / 2;
      splinePath += ` C ${midX} ${prev.ySvg}, ${midX} ${p.ySvg}, ${p.xSvg} ${p.ySvg}`;
    }
  });

  const selIdx = stages.findIndex((st) => String(st.id) === String(selectedStageId));

  return (
    <div className="bp-row">
      <div className="bp-lane-label is-subtle border-b border-border">
        <Typography as="span" variant="caption" weight="semibold">
          {t.laneEmotionTitle}
        </Typography>
        <Typography as="span" variant="caption" weight="regular" tone="muted">
          {t.laneEmotionSub}
        </Typography>
      </div>
      <div className="cx-curve-canvas">
        {selIdx >= 0 && (
          <div
            className="cx-curve-selected-band"
            style={{
              left: `${(selIdx / count) * 100}%`,
              width: `${(1 / count) * 100}%`,
            }}
          />
        )}
        <div className="cx-curve-guide" style={{ top: `${(yFor(5) / vh) * 100}%` }} />
        <div className="cx-curve-guide" style={{ top: `${(yFor(3) / vh) * 100}%` }} />
        <div className="cx-curve-guide" style={{ top: `${(yFor(1) / vh) * 100}%` }} />

        <svg
          className="cx-curve-svg"
          width="100%"
          height="80"
          viewBox={`0 0 ${vw} ${vh}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d={splinePath}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {pts.map((p) => {
          const roleCls =
            p.stage.cxRole === "signature-peak"
              ? "is-peak"
              : p.stage.cxRole === "positive-ending"
                ? "is-ending"
                : "";
          const selCls =
            String(p.stage.id) === String(selectedStageId) ? "is-selected" : "";
          const scoreLabel = p.stage.emotion != null ? String(p.stage.emotion) : "—";
          return (
            <Button
              key={String(p.stage.id)}
              variant="ghost"
              size="icon"
              onClick={() => onSelectStage(p.stage.id)}
              className={`cx-curve-node ${roleCls} ${selCls}`}
              style={{ left: `${p.xPct}%`, top: `${p.yPct}%` }}
              aria-label={`${p.stage.code} ${cleanStageTitle(p.stage.name)} ${t.emotionWord} ${scoreLabel} ${t.outOfFive}`}
            >
              <span>{scoreLabel}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
};
