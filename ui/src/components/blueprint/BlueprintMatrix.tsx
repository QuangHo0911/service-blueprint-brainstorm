import React, { useEffect, useRef, useState } from "react";
import type { BlueprintActor, BlueprintStage } from "@/lib/types";
import type { UiStrings } from "@/lib/i18n";
import { cleanConnectorText, cleanStageTitle } from "@/lib/i18n";
import { actorDotClass, hasCxMatrixRow, matchesActorFilter } from "@/lib/helpers";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SvgIcon } from "./SvgIcon";
import { EmotionSplineChart } from "./EmotionSplineChart";

interface BlueprintMatrixProps {
  stages: BlueprintStage[];
  actors: BlueprintActor[];
  timeUnit: string;
  mode: "offpeak" | "peak";
  density: "overview" | "full";
  actorFilter: string;
  showFailPoints: boolean;
  selectedStageId: number | string;
  t: UiStrings;
  onOpenStage: (stageId: number | string, section?: string) => void;
}

export const BlueprintMatrix: React.FC<BlueprintMatrixProps> = ({
  stages,
  actors,
  timeUnit,
  mode,
  density,
  actorFilter,
  showFailPoints,
  selectedStageId,
  t,
  onOpenStage,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);
  const [navInfo, setNavInfo] = useState({
    visible: false,
    first: 1,
    last: stages.length,
    canPrev: false,
    canNext: false,
  });

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const updateNav = () => {
      rafRef.current = 0;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 8 || stages.length <= 1) {
        setNavInfo({
          visible: false,
          first: 1,
          last: stages.length,
          canPrev: false,
          canNext: false,
        });
        return;
      }
      const laneW = window.innerWidth <= 1024 ? 104 : 152;
      const colW = Math.max(180, (el.scrollWidth - laneW) / stages.length);
      const viewW = Math.max(colW, el.clientWidth - laneW);
      const first = Math.min(stages.length, Math.max(1, Math.floor(el.scrollLeft / colW) + 1));
      const last = Math.min(
        stages.length,
        Math.max(first, Math.ceil((el.scrollLeft + viewW) / colW)),
      );
      setNavInfo({
        visible: true,
        first,
        last,
        canPrev: el.scrollLeft > 4,
        canNext: el.scrollLeft < maxScroll - 4,
      });
    };

    const schedule = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(updateNav);
      }
    };

    schedule();
    el.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      el.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [stages.length]);

  const scrollByStage = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = window.innerWidth <= 1024 ? 240 : 280;
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step, behavior: prefersReduced ? "auto" : "smooth" });
  };

  if (!stages.length) {
    return (
      <div className="bp-matrix-card">
        <div className="py-12 text-center text-body text-muted-foreground">{t.emptyStages}</div>
      </div>
    );
  }

  const countActorHits = (stage: BlueprintStage) => {
    if (actorFilter === "all") return 0;
    let count = 0;
    (stage.frontstageSteps || []).forEach((st) => {
      if (matchesActorFilter(st.actor, actorFilter)) count++;
    });
    (stage.backstageSteps || []).forEach((st) => {
      if (matchesActorFilter(st.actor, actorFilter)) count++;
    });
    if (stage.recoveryPlaybook && matchesActorFilter(stage.recoveryPlaybook.owner, actorFilter)) {
      count++;
    }
    return count;
  };

  const hasBottlenecks = stages.some((st) => Boolean(st.isBottleneck));
  const stageColCls = (stage: BlueprintStage) => {
    const cls: string[] = [];
    if (String(stage.id) === String(selectedStageId)) cls.push("is-selected");
    if (actorFilter !== "all" && countActorHits(stage) === 0) cls.push("is-actor-dimmed");
    if (showFailPoints && hasBottlenecks && !stage.isBottleneck) cls.push("is-fail-softened");
    return cls.join(" ");
  };

  const showFull = density === "full";
  const showEmotion = hasCxMatrixRow(stages);

  return (
    <div className="flex flex-col gap-3">
      {navInfo.visible && (
        <div className="flex items-center justify-between gap-2 no-print">
          <span className="text-caption font-medium text-muted-foreground num-cell">
            {t.stagesRangePrefix} {navInfo.first}–{navInfo.last} {t.stagesOf} {stages.length}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              disabled={!navInfo.canPrev}
              onClick={() => scrollByStage(-1)}
              aria-label={t.scrollLeftLabel}
            >
              <SvgIcon name="chevron-left" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              disabled={!navInfo.canNext}
              onClick={() => scrollByStage(1)}
              aria-label={t.scrollRightLabel}
            >
              <SvgIcon name="chevron-right" />
            </Button>
          </div>
        </div>
      )}

      <div
        ref={scrollRef}
        className="bp-matrix-card"
        role="region"
        aria-label={t.matrixScrollLabel}
        tabIndex={0}
      >
        <div
          className="bp-grid-wrap"
          style={{ ["--bp-stage-count" as string]: String(stages.length) }}
        >
          {/* Stage Header Row */}
          <div className="bp-row bp-row-border-strong">
            <div className="bp-lane-label is-header">
              <span>{t.laneStage}</span>
              <span className="font-normal text-muted-foreground">{t.laneDuration}</span>
            </div>
            {stages.map((stage) => {
              const showFailBadge = showFailPoints && Boolean(stage.isBottleneck);
              const dur = mode === "offpeak" ? stage.timeOffPeak : stage.timePeak;
              const isPeakHot = mode === "peak" && Boolean(stage.isBottleneck);
              const hits = countActorHits(stage);
              return (
                <button
                  key={String(stage.id)}
                  type="button"
                  onClick={() => onOpenStage(stage.id)}
                  className={`bp-stage-head-btn ${stageColCls(stage)} ${
                    showFailBadge ? "is-fail-ring" : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-caption font-bold text-primary num-cell">{stage.code}</span>
                    {stage.cxRole === "signature-peak" && (
                      <Badge variant="warning">{t.rolePeak}</Badge>
                    )}
                    {stage.cxRole === "positive-ending" && (
                      <Badge variant="primary">{t.roleEnding}</Badge>
                    )}
                    {showFailBadge && (
                      <Badge variant="destructive">
                        <SvgIcon name="alert" />
                        <span>{t.bottleneckBadge}</span>
                      </Badge>
                    )}
                  </div>
                  <div className="text-body font-semibold leading-snug text-foreground">
                    {cleanStageTitle(stage.name)}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <span
                      className={`text-caption font-medium num-cell ${
                        isPeakHot ? "font-semibold text-destructive" : "text-muted-foreground"
                      }`}
                    >
                      {dur}
                    </span>
                    {actorFilter !== "all" && hits > 0 && (
                      <Badge variant="primary" className="num-cell">
                        {hits} {hits === 1 ? t.actionSingular : t.actionPlural}
                      </Badge>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Lane 1: Emotion & Peak-End (omitted on v1.1) */}
          {showEmotion && (
            <EmotionSplineChart
              stages={stages}
              selectedStageId={selectedStageId}
              t={t}
              onSelectStage={(sid) => onOpenStage(sid)}
            />
          )}

          {/* Lane 2: Touchpoints & KPI */}
          <div className="bp-row bp-row-border">
            <div className="bp-lane-label">
              <span>{t.laneTouchpointsTitle}</span>
              <span className="flex flex-wrap items-center gap-2 font-normal text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <span className="actor-dot dot-physical" aria-hidden="true" />
                  <span>{t.physicalLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="actor-dot dot-digital" aria-hidden="true" />
                  <span>{t.digitalLabel}</span>
                </span>
              </span>
            </div>
            {stages.map((s) => {
              const combined = [
                ...(s.physicalEvidence || []).map((txt) => ({ kind: "physical" as const, text: txt })),
                ...(s.digitalEvidence || []).map((txt) => ({ kind: "digital" as const, text: txt })),
              ];
              const visibleItems = showFull ? combined : combined.slice(0, 2);
              const extraCount = Math.max(0, combined.length - 2);
              const dur = mode === "offpeak" ? s.timeOffPeak : s.timePeak;
              const isPeakHot = mode === "peak" && Boolean(s.isBottleneck);
              const delta =
                mode === "peak" &&
                !s.isStayPhase &&
                s.maxPeak != null &&
                s.maxOff != null &&
                Number(s.maxPeak) > Number(s.maxOff)
                  ? `+${Math.round((Number(s.maxPeak) - Number(s.maxOff)) * 10) / 10} ${timeUnit}`
                  : "";
              const waitLine =
                s.waitDesign && (s.waitDesign.completionFeedback || s.waitDesign.preProcessAck);

              return (
                <div key={String(s.id)} className={`bp-stage-cell ${stageColCls(s)}`}>
                  {visibleItems.length ? (
                    <ul className="m-0 list-none p-0 flex flex-col gap-1.5">
                      {visibleItems.map((tp, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-body text-foreground">
                          <span
                            className={`actor-dot mt-1.5 ${
                              tp.kind === "physical" ? "dot-physical" : "dot-digital"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="sr-only">
                            {tp.kind === "physical" ? t.physicalLabel : t.digitalLabel}:{" "}
                          </span>
                          <span>{tp.text}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-caption text-muted-foreground">—</span>
                  )}

                  {showFull && waitLine && (
                    <div className="text-caption text-muted-foreground">{waitLine}</div>
                  )}

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                    <span
                      className={`text-caption font-semibold num-cell ${
                        isPeakHot ? "text-destructive" : "text-secondary-foreground"
                      }`}
                    >
                      {dur}
                    </span>
                    {delta && <Badge variant="warning">{delta}</Badge>}
                  </div>

                  {showFailPoints && s.isBottleneck && s.failPoint && (
                    <div className="rounded-sm border border-destructive-border bg-destructive-soft p-2 text-caption text-destructive">
                      <div className="mb-0.5 flex items-center gap-1 font-semibold">
                        <SvgIcon name="alert" />
                        <span>{t.riskLabel}</span>
                      </div>
                      <div className="text-foreground">{s.failPoint}</div>
                    </div>
                  )}

                  {!showFull && extraCount > 0 && (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => onOpenStage(s.id, "touchpoints")}
                      className="self-start px-0 h-auto no-print"
                    >
                      <span>
                        {t.morePrefix}
                        {extraCount} {t.moreSuffix}
                      </span>
                      <SvgIcon name="arrow-right" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Lane 3: Customer Journey */}
          <div className="bp-row bp-row-subtle">
            <div className="bp-lane-label is-subtle">
              <span>{t.laneJourneyTitle}</span>
              <span className="font-normal text-muted-foreground">{t.laneJourneySub}</span>
            </div>
            {stages.map((s) => {
              const flows = s.customerFlows || [];
              const flatSteps: {
                num: number | string;
                text: string;
                scenario: string | null;
                connector: string | null;
              }[] = [];
              flows.forEach((fl, flIdx) => {
                (fl.steps || []).forEach((st, stIdx) => {
                  flatSteps.push({
                    num: st.num,
                    text: st.text,
                    scenario: stIdx === 0 && fl.label && flIdx > 0 ? fl.label : null,
                    connector: stIdx === 0 && flIdx > 0 ? cleanConnectorText(fl.connectorBefore) : null,
                  });
                });
              });
              const visible = showFull ? flatSteps : flatSteps.slice(0, 2);
              const extraCount = Math.max(0, flatSteps.length - 2);
              const firstLabel = flows[0]?.label || null;

              return (
                <div key={String(s.id)} className={`bp-stage-cell ${stageColCls(s)}`}>
                  {showFull && firstLabel && (
                    <div className="text-caption font-semibold text-primary">{firstLabel}</div>
                  )}
                  <ol className="m-0 list-none p-0 flex flex-col gap-1.5">
                    {visible.map((st, idx) => (
                      <React.Fragment key={idx}>
                        {st.scenario && (
                          <li className="pt-1 text-caption font-semibold text-primary">
                            {st.connector ? `${st.connector} · ` : ""}
                            {st.scenario}
                          </li>
                        )}
                        <li className="flex items-start gap-1.5 text-body">
                          <span className="font-semibold text-muted-foreground num-cell">
                            {st.num}.
                          </span>
                          <span>{st.text}</span>
                        </li>
                      </React.Fragment>
                    ))}
                  </ol>
                  {!showFull && extraCount > 0 && (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => onOpenStage(s.id, "journey")}
                      className="self-start px-0 h-auto no-print"
                    >
                      <span>
                        {t.morePrefix}
                        {extraCount} {t.moreSuffix}
                      </span>
                      <SvgIcon name="arrow-right" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Boundary 1: Line of Interaction */}
          <div
            className="bp-divider-row line-interaction"
            data-boundary="line-of-interaction"
            role="separator"
            aria-label={`${t.divInteractionTitle} — ${t.divInteractionDesc}`}
          >
            <div className="bp-divider-sticky">
              <SvgIcon name="chevron-down" />
              <span className="font-semibold">{t.divInteractionTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-normal">{t.divInteractionDesc}</span>
            </div>
          </div>

          {/* Lane 4: Frontstage */}
          <div className="bp-row">
            <div className="bp-lane-label">
              <span>{t.laneFrontTitle}</span>
              <span className="font-normal text-muted-foreground">{t.laneFrontSub}</span>
            </div>
            {stages.map((s) => {
              const steps = s.frontstageSteps || [];
              const visible = showFull ? steps : steps.slice(0, 2);
              const extraCount = Math.max(0, steps.length - 2);
              return (
                <div key={String(s.id)} className={`bp-stage-cell ${stageColCls(s)}`}>
                  {visible.length ? (
                    <div className="flex flex-col gap-2">
                      {visible.map((item, idx) => {
                        const matched = matchesActorFilter(item.actor, actorFilter);
                        const cls =
                          actorFilter === "all"
                            ? ""
                            : matched
                              ? "is-match"
                              : "is-dimmed";
                        return (
                          <div key={idx} className={`editorial-step ${cls}`}>
                            <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-foreground">
                              <span
                                className={`actor-dot ${actorDotClass(item.actor, actors)}`}
                                aria-hidden="true"
                              />
                              <span>{item.actor}</span>
                            </span>
                            <div className="text-body text-secondary-foreground">{item.text}</div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-caption text-muted-foreground">—</span>
                  )}
                  {!showFull && extraCount > 0 && (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => onOpenStage(s.id, "frontstage")}
                      className="self-start px-0 h-auto no-print"
                    >
                      <span>
                        {t.morePrefix}
                        {extraCount} {t.moreSuffix}
                      </span>
                      <SvgIcon name="arrow-right" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Boundary 2: Line of Visibility */}
          <div
            className="bp-divider-row line-visibility"
            data-boundary="line-of-visibility"
            role="separator"
            aria-label={`${t.divVisibilityTitle} — ${t.divVisibilityDesc}`}
          >
            <div className="bp-divider-sticky">
              <SvgIcon name="chevron-down" />
              <span className="font-semibold">{t.divVisibilityTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-normal text-secondary-foreground">{t.divVisibilityDesc}</span>
            </div>
          </div>

          {/* Lane 5: Backstage & Recovery */}
          <div className="bp-row bp-row-subtle">
            <div className="bp-lane-label is-subtle">
              <span>{t.laneBackTitle}</span>
              <span className="font-normal text-muted-foreground">{t.laneBackSub}</span>
            </div>
            {stages.map((s) => {
              const steps = s.backstageSteps || [];
              const visible = showFull ? steps : steps.slice(0, 2);
              const extraCount = Math.max(0, steps.length - 2);
              const hasRecPill = Boolean(s.failPoint && s.recoveryPlaybook);
              return (
                <div key={String(s.id)} className={`bp-stage-cell ${stageColCls(s)}`}>
                  {visible.length ? (
                    <div className="flex flex-col gap-2">
                      {visible.map((item, idx) => {
                        const matched = matchesActorFilter(item.actor, actorFilter);
                        const cls =
                          actorFilter === "all"
                            ? ""
                            : matched
                              ? "is-match"
                              : "is-dimmed";
                        return (
                          <div key={idx} className={`editorial-step ${cls}`}>
                            <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-foreground">
                              <span
                                className={`actor-dot ${actorDotClass(item.actor, actors)}`}
                                aria-hidden="true"
                              />
                              <span>{item.actor}</span>
                            </span>
                            <div className="text-body text-secondary-foreground">{item.text}</div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-caption text-muted-foreground">—</span>
                  )}

                  {hasRecPill && s.recoveryPlaybook && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => onOpenStage(s.id, "recovery")}
                      className="self-start rounded-full h-7 text-caption no-print"
                    >
                      <SvgIcon name="shield" />
                      <span>
                        {t.recoverySlaPrefix} · {s.recoveryPlaybook.sla}
                      </span>
                    </Button>
                  )}

                  {showFailPoints && s.failPoint && (
                    <div className="rounded-sm border border-destructive-border bg-destructive-soft p-2 text-caption text-destructive">
                      <div className="mb-0.5 flex items-center gap-1 font-semibold">
                        <SvgIcon name="alert" />
                        <span>{t.riskLabel}</span>
                      </div>
                      <div className="text-foreground">{s.failPoint}</div>
                    </div>
                  )}

                  {!showFull && extraCount > 0 && (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => onOpenStage(s.id, "backstage")}
                      className="self-start px-0 h-auto no-print"
                    >
                      <span>
                        {t.morePrefix}
                        {extraCount} {t.moreSuffix}
                      </span>
                      <SvgIcon name="arrow-right" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Boundary 3: Line of Internal Interaction */}
          <div
            className="bp-divider-row line-internal"
            data-boundary="line-of-internal-interaction"
            role="separator"
            aria-label={`${t.divInternalTitle} — ${t.divInternalDesc}`}
          >
            <div className="bp-divider-sticky">
              <SvgIcon name="chevron-down" />
              <span className="font-semibold">{t.divInternalTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-normal text-muted-foreground">{t.divInternalDesc}</span>
            </div>
          </div>

          {/* Lane 6: Support & Inventory */}
          <div className="bp-row">
            <div className="bp-lane-label">
              <span>{t.laneSupportInvTitle}</span>
              <span className="font-normal text-muted-foreground">{t.laneSupportInvSub}</span>
            </div>
            {stages.map((s) => {
              const sysList = s.support || [];
              const visibleSys = showFull ? sysList : sysList.slice(0, 2);
              const invItems = (s.inventoryMapping || []).flatMap((m) => m.items || []);
              const invWord = invItems.length === 1 ? t.invCountSingular : t.invCountPlural;

              return (
                <div key={String(s.id)} className={`bp-stage-cell ${stageColCls(s)}`}>
                  {visibleSys.length ? (
                    <div className="flex flex-col gap-2">
                      {visibleSys.map((sp, idx) => {
                        const matched = matchesActorFilter(sp.actor, actorFilter);
                        const cls =
                          actorFilter === "all"
                            ? ""
                            : matched
                              ? "is-match"
                              : "is-dimmed";
                        return (
                          <div key={idx} className={`editorial-step ${cls}`}>
                            <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-foreground">
                              <span
                                className={`actor-dot ${actorDotClass(sp.actor, actors)}`}
                                aria-hidden="true"
                              />
                              <span>{sp.actor}</span>
                            </span>
                            <div className="text-body text-secondary-foreground">{sp.text}</div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-caption text-muted-foreground">—</span>
                  )}

                  {invItems.length > 0 ? (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => onOpenStage(s.id, "inventory")}
                      className="self-start px-0 h-auto num-cell no-print"
                    >
                      <span>
                        {invItems.length} {invWord}
                      </span>
                      <SvgIcon name="arrow-right" />
                    </Button>
                  ) : (
                    <span className="text-caption text-muted-foreground">—</span>
                  )}

                  {showFull && invItems.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {invItems.map((it, idx) => (
                        <Badge key={idx} variant="chip">
                          {it}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
