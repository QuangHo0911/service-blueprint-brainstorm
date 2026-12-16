import React, { useEffect, useRef, useState } from "react";
import type { BlueprintActor, BlueprintStage } from "@/lib/types";
import type { UiStrings } from "@/lib/i18n";
import { cleanConnectorText, cleanStageTitle } from "@/lib/i18n";
import { actorDotClass, hasCxMatrixRow, matchesActorFilter } from "@/lib/helpers";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";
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
    firstCode: stages[0]?.code || "S1",
    lastCode: stages[stages.length - 1]?.code || `S${stages.length}`,
    canPrev: false,
    canNext: false,
  });

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const updateNav = () => {
      rafRef.current = 0;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 8 || stages.length <= 1 || el.clientWidth === 0) {
        setNavInfo({
          visible: false,
          firstCode: stages[0]?.code || "S1",
          lastCode: stages[stages.length - 1]?.code || `S${stages.length}`,
          canPrev: false,
          canNext: false,
        });
        return;
      }

      const containerRect = el.getBoundingClientRect();
      const laneEl = el.querySelector<HTMLElement>(".bp-lane-label.is-header");
      const laneWidth = laneEl ? laneEl.getBoundingClientRect().width : 0;
      const visibleLeft = containerRect.left + laneWidth;
      const visibleRight = containerRect.right;

      const headBtns = Array.from(el.querySelectorAll<HTMLElement>(".bp-stage-head-btn"));
      const visibleIndices: number[] = [];
      headBtns.forEach((btn, idx) => {
        const rect = btn.getBoundingClientRect();
        const overlap = Math.min(rect.right, visibleRight) - Math.max(rect.left, visibleLeft);
        if (overlap >= 80) {
          visibleIndices.push(idx);
        }
      });

      const firstIdx = visibleIndices.length ? visibleIndices[0] : 0;
      const lastIdx = visibleIndices.length
        ? visibleIndices[visibleIndices.length - 1]
        : firstIdx;

      setNavInfo({
        visible: true,
        firstCode: stages[firstIdx]?.code || `S${firstIdx + 1}`,
        lastCode: stages[lastIdx]?.code || `S${lastIdx + 1}`,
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

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(schedule);
      ro.observe(el);
    }

    return () => {
      el.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (ro) ro.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [stages]);

  const scrollByStage = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const firstHead = el.querySelector<HTMLElement>(".bp-stage-head-btn");
    const step = firstHead ? Math.round(firstHead.getBoundingClientRect().width) : 274;
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step, behavior: prefersReduced ? "auto" : "smooth" });
  };

  if (!stages.length) {
    return (
      <div className="bp-matrix-card">
        <Typography as="div" variant="body" tone="muted" className="py-12 text-center">
          {t.emptyStages}
        </Typography>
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
    (stage.support || []).forEach((sp) => {
      if (matchesActorFilter(sp.actor, actorFilter)) count++;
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
    <div className="min-w-0 flex flex-col gap-3">
      {navInfo.visible && (
        <div className="flex items-center justify-between gap-2 no-print">
          <Typography as="span" variant="caption" weight="medium" tone="muted" tabular>
            {t.stagesRangePrefix} {navInfo.firstCode}–{navInfo.lastCode} {t.stagesOf} {stages.length}
          </Typography>
          <div className="flex items-center gap-2">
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
              <Typography as="span" variant="caption" weight="semibold">
                {t.laneStage}
              </Typography>
              <Typography as="span" variant="caption" weight="regular" tone="muted">
                {t.laneDuration}
              </Typography>
            </div>
            {stages.map((stage) => {
              const showFailBadge = showFailPoints && Boolean(stage.isBottleneck);
              const dur = mode === "offpeak" ? stage.timeOffPeak : stage.timePeak;
              const isPeakHot = mode === "peak" && Boolean(stage.isBottleneck);
              const hits = countActorHits(stage);
              return (
                <Button
                  key={String(stage.id)}
                  variant="ghost"
                  onClick={() => onOpenStage(stage.id)}
                  className={`bp-stage-head-btn ${stageColCls(stage)} ${
                    showFailBadge ? "is-fail-ring" : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Typography as="span" variant="caption" weight="bold" tone="primary" tabular>
                      {stage.code}
                    </Typography>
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
                  <Typography as="div" variant="body" weight="semibold">
                    {cleanStageTitle(stage.name)}
                  </Typography>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <Typography
                      as="span"
                      variant="caption"
                      weight={isPeakHot ? "semibold" : "medium"}
                      tone={isPeakHot ? "destructive" : "muted"}
                      tabular
                    >
                      {dur}
                    </Typography>
                    {actorFilter !== "all" && hits > 0 && (
                      <Badge variant="primary" className="num-cell">
                        {hits} {hits === 1 ? t.actionSingular : t.actionPlural}
                      </Badge>
                    )}
                  </div>
                </Button>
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
              <Typography as="span" variant="caption" weight="semibold">
                {t.laneTouchpointsTitle}
              </Typography>
              <div className="flex flex-wrap items-center gap-1">
                <Badge variant="actor-dot" dotClassName="dot-physical">
                  <span>{t.physicalLabel}</span>
                </Badge>
                <Badge variant="actor-dot" dotClassName="dot-digital">
                  <span>{t.digitalLabel}</span>
                </Badge>
              </div>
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
                    <ul className="m-0 list-none p-0 flex flex-col gap-2">
                      {visibleItems.map((tp, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            className={`actor-dot mt-2 ${
                              tp.kind === "physical" ? "dot-physical" : "dot-digital"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="sr-only">
                            {tp.kind === "physical" ? t.physicalLabel : t.digitalLabel}:{" "}
                          </span>
                          <Typography as="span" variant="body">
                            {tp.text}
                          </Typography>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Typography as="span" variant="caption" weight="regular" tone="muted">
                      —
                    </Typography>
                  )}

                  {showFull && waitLine && (
                    <Typography as="div" variant="caption" weight="regular" tone="muted">
                      {waitLine}
                    </Typography>
                  )}

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                    <Typography
                      as="span"
                      variant="caption"
                      weight="semibold"
                      tone={isPeakHot ? "destructive" : "secondary"}
                      tabular
                    >
                      {dur}
                    </Typography>
                    {delta && <Badge variant="warning">{delta}</Badge>}
                  </div>

                  {showFailPoints && s.isBottleneck && s.failPoint && (
                    <div className="bp-risk-callout">
                      <Typography
                        as="div"
                        variant="caption"
                        weight="semibold"
                        tone="destructive"
                        className="flex items-center gap-1"
                      >
                        <SvgIcon name="alert" />
                        <span>{t.riskLabel}</span>
                      </Typography>
                      <Typography as="div" variant="caption" weight="regular">
                        {s.failPoint}
                      </Typography>
                    </div>
                  )}

                  {!showFull && extraCount > 0 && (
                    <Button
                      variant="link"
                      size="inline"
                      onClick={() => onOpenStage(s.id, "touchpoints")}
                      className="self-start no-print"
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
              <Typography as="span" variant="caption" weight="semibold">
                {t.laneJourneyTitle}
              </Typography>
              <Typography as="span" variant="caption" weight="regular" tone="muted">
                {t.laneJourneySub}
              </Typography>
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
                    <Typography as="div" variant="caption" weight="semibold" tone="primary">
                      {firstLabel}
                    </Typography>
                  )}
                  <ol className="m-0 list-none p-0 flex flex-col gap-2">
                    {visible.map((st, idx) => (
                      <React.Fragment key={idx}>
                        {st.scenario && (
                          <li className="pt-1">
                            <Typography as="span" variant="caption" weight="semibold" tone="primary">
                              {st.connector ? `${st.connector} · ` : ""}
                              {st.scenario}
                            </Typography>
                          </li>
                        )}
                        <li className="flex items-start gap-2">
                          <Typography as="span" variant="body" weight="semibold" tone="muted" tabular>
                            {st.num}.
                          </Typography>
                          <Typography as="span" variant="body">
                            {st.text}
                          </Typography>
                        </li>
                      </React.Fragment>
                    ))}
                  </ol>
                  {!showFull && extraCount > 0 && (
                    <Button
                      variant="link"
                      size="inline"
                      onClick={() => onOpenStage(s.id, "journey")}
                      className="self-start no-print"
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
              <Typography as="span" variant="caption" weight="semibold" className="text-inherit">
                {t.divInteractionTitle}
              </Typography>
              <span aria-hidden="true">·</span>
              <Typography as="span" variant="caption" weight="regular" className="text-inherit">
                {t.divInteractionDesc}
              </Typography>
            </div>
          </div>

          {/* Lane 4: Frontstage */}
          <div className="bp-row">
            <div className="bp-lane-label">
              <Typography as="span" variant="caption" weight="semibold">
                {t.laneFrontTitle}
              </Typography>
              <Typography as="span" variant="caption" weight="regular" tone="muted">
                {t.laneFrontSub}
              </Typography>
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
                            <Badge
                              variant="actor-dot"
                              dotClassName={actorDotClass(item.actor, actors)}
                              className="self-start"
                            >
                              <span>{item.actor}</span>
                            </Badge>
                            <Typography as="div" variant="body" tone="secondary">
                              {item.text}
                            </Typography>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <Typography as="span" variant="caption" weight="regular" tone="muted">
                      —
                    </Typography>
                  )}
                  {!showFull && extraCount > 0 && (
                    <Button
                      variant="link"
                      size="inline"
                      onClick={() => onOpenStage(s.id, "frontstage")}
                      className="self-start no-print"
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
              <Typography as="span" variant="caption" weight="semibold">
                {t.divVisibilityTitle}
              </Typography>
              <span aria-hidden="true">·</span>
              <Typography as="span" variant="caption" weight="regular" tone="secondary">
                {t.divVisibilityDesc}
              </Typography>
            </div>
          </div>

          {/* Lane 5: Backstage & Recovery */}
          <div className="bp-row bp-row-subtle">
            <div className="bp-lane-label is-subtle">
              <Typography as="span" variant="caption" weight="semibold">
                {t.laneBackTitle}
              </Typography>
              <Typography as="span" variant="caption" weight="regular" tone="muted">
                {t.laneBackSub}
              </Typography>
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
                            <Badge
                              variant="actor-dot"
                              dotClassName={actorDotClass(item.actor, actors)}
                              className="self-start"
                            >
                              <span>{item.actor}</span>
                            </Badge>
                            <Typography as="div" variant="body" tone="secondary">
                              {item.text}
                            </Typography>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <Typography as="span" variant="caption" weight="regular" tone="muted">
                      —
                    </Typography>
                  )}

                  {hasRecPill && s.recoveryPlaybook && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => onOpenStage(s.id, "recovery")}
                      className="self-start no-print"
                    >
                      <SvgIcon name="shield" />
                      <span>
                        {t.recoverySlaPrefix} · {s.recoveryPlaybook.sla}
                      </span>
                    </Button>
                  )}

                  {showFailPoints && s.failPoint && (
                    <div className="bp-risk-callout">
                      <Typography
                        as="div"
                        variant="caption"
                        weight="semibold"
                        tone="destructive"
                        className="flex items-center gap-1"
                      >
                        <SvgIcon name="alert" />
                        <span>{t.riskLabel}</span>
                      </Typography>
                      <Typography as="div" variant="caption" weight="regular">
                        {s.failPoint}
                      </Typography>
                    </div>
                  )}

                  {!showFull && extraCount > 0 && (
                    <Button
                      variant="link"
                      size="inline"
                      onClick={() => onOpenStage(s.id, "backstage")}
                      className="self-start no-print"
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
              <Typography as="span" variant="caption" weight="semibold" tone="secondary">
                {t.divInternalTitle}
              </Typography>
              <span aria-hidden="true">·</span>
              <Typography as="span" variant="caption" weight="regular" tone="muted">
                {t.divInternalDesc}
              </Typography>
            </div>
          </div>

          {/* Lane 6: Support & Inventory */}
          <div className="bp-row">
            <div className="bp-lane-label">
              <Typography as="span" variant="caption" weight="semibold">
                {t.laneSupportInvTitle}
              </Typography>
              <Typography as="span" variant="caption" weight="regular" tone="muted">
                {t.laneSupportInvSub}
              </Typography>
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
                            <Badge
                              variant="actor-dot"
                              dotClassName={actorDotClass(sp.actor, actors)}
                              className="self-start"
                            >
                              <span>{sp.actor}</span>
                            </Badge>
                            <Typography as="div" variant="body" tone="secondary">
                              {sp.text}
                            </Typography>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <Typography as="span" variant="caption" weight="regular" tone="muted">
                      —
                    </Typography>
                  )}

                  {invItems.length > 0 ? (
                    <Button
                      variant="link"
                      size="inline"
                      onClick={() => onOpenStage(s.id, "inventory")}
                      className="self-start num-cell no-print"
                    >
                      <span>
                        {invItems.length} {invWord}
                      </span>
                      <SvgIcon name="arrow-right" />
                    </Button>
                  ) : (
                    <Typography as="span" variant="caption" weight="regular" tone="muted">
                      —
                    </Typography>
                  )}

                  {showFull && invItems.length > 0 && (
                    <div className="flex flex-wrap gap-2">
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
