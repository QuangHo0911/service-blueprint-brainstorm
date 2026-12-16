import React, { useEffect, useRef } from "react";
import type { BlueprintLocaleData } from "@/lib/types";
import type { UiStrings } from "@/lib/i18n";
import { cleanConnectorText, cleanStageTitle } from "@/lib/i18n";
import { actorDotClass, findStageByLabel } from "@/lib/helpers";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";
import { SvgIcon } from "./SvgIcon";

interface InspectorSheetProps {
  open: boolean;
  mode: "stage" | "brief";
  stageId: number | string;
  section?: string;
  data: BlueprintLocaleData;
  t: UiStrings;
  onOpenChange: (open: boolean) => void;
  onSelectStage: (stageId: number | string, section?: string) => void;
}

export const InspectorSheet: React.FC<InspectorSheetProps> = ({
  open,
  mode,
  stageId,
  section,
  data,
  t,
  onOpenChange,
  onSelectStage,
}) => {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const stages = data.stages || [];
  const actors = data.actors || [];
  const idx = Math.max(
    0,
    stages.findIndex((st) => String(st.id) === String(stageId)),
  );
  const stage = stages[idx];
  const prevId = stages.length ? stages[idx > 0 ? idx - 1 : stages.length - 1].id : stageId;
  const nextId = stages.length ? stages[idx < stages.length - 1 ? idx + 1 : 0].id : stageId;

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      if (section && mode === "stage") {
        const el = document.getElementById(`drawer-${section}-section`);
        if (el) {
          const prefersReduced =
            window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          el.scrollIntoView({ block: "start", behavior: prefersReduced ? "auto" : "smooth" });
          return;
        }
      }
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
    }, 30);
    return () => window.clearTimeout(timer);
  }, [open, mode, stageId, section]);

  const offLabel = data.offPeakLabel || t.defaultOffPeak;
  const peakLabel = data.peakLabel || t.defaultPeak;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent variant="right-inspector">
        {mode === "stage" && stage ? (
          <>
            <div className="flex flex-col gap-2 border-b border-border p-[var(--sheet-pad)]">
              <div className="flex items-center justify-between gap-2">
                <Typography
                  as="span"
                  variant="caption"
                  weight="semibold"
                  tone="primary"
                  tabular
                  className="inline-flex items-center gap-2"
                >
                  <span>{stage.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {idx + 1} / {stages.length}
                  </span>
                </Typography>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onSelectStage(prevId)}
                    aria-label={t.prevStage}
                  >
                    <SvgIcon name="arrow-left" />
                    <span>{t.prevStage}</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onSelectStage(nextId)}
                    aria-label={t.nextStage}
                  >
                    <span>{t.nextStage}</span>
                    <SvgIcon name="arrow-right" />
                  </Button>
                  <SheetClose asChild>
                    <Button variant="outline" size="icon" aria-label={t.closeDrawer}>
                      <SvgIcon name="x" />
                    </Button>
                  </SheetClose>
                </div>
              </div>
              <SheetTitle asChild>
                <Typography as="h2" variant="h3" weight="bold">
                  {cleanStageTitle(stage.name)}
                  {stage.en ? ` (${stage.en})` : ""}
                </Typography>
              </SheetTitle>
              <SheetDescription className="sr-only">{stage.goal}</SheetDescription>
            </div>

            <div
              ref={bodyRef}
              className="flex-1 overflow-y-auto p-[var(--sheet-pad)] flex flex-col gap-6"
            >
              {/* Goal */}
              <section className="drawer-section flex flex-col gap-2">
                <Typography as="h3" variant="caption" weight="bold" tone="primary" className="uppercase">
                  {t.goalAtStage}
                </Typography>
                <div className="flex flex-wrap items-center gap-2">
                  {stage.cxRole === "signature-peak" && (
                    <Badge variant="warning">
                      <SvgIcon name="star" />
                      <span>{t.rolePeak}</span>
                    </Badge>
                  )}
                  {stage.cxRole === "positive-ending" && (
                    <Badge variant="primary">
                      <SvgIcon name="check" />
                      <span>{t.roleEnding}</span>
                    </Badge>
                  )}
                  {stage.emotion != null && (
                    <Badge variant="neutral" className="num-cell">
                      {stage.emotion}/5
                    </Badge>
                  )}
                  {stage.peakEndTag && <Badge variant="neutral">{stage.peakEndTag}</Badge>}
                </div>
                <Typography as="p" variant="body" weight="medium">
                  {stage.goal}
                </Typography>
                {stage.emotionNote && (
                  <Typography as="p" variant="body" tone="secondary">
                    {stage.emotionNote}
                  </Typography>
                )}
              </section>

              {/* KPIs & Wait Design */}
              <section className="drawer-section flex flex-col gap-2 border-t border-border pt-4">
                <Typography
                  as="h3"
                  variant="caption"
                  weight="bold"
                  tone="muted"
                  className="flex items-center gap-2 uppercase"
                >
                  <SvgIcon name="clock" />
                  <span>{t.kpisAndWaitTitle}</span>
                </Typography>
                <dl className="m-0 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="bp-drawer-kv">
                    <Typography as="dt" variant="caption" weight="medium" tone="muted">
                      {offLabel}
                    </Typography>
                    <Typography as="dd" variant="body" weight="semibold" tabular>
                      {stage.timeOffPeak}
                    </Typography>
                  </div>
                  <div className="bp-drawer-kv">
                    <Typography as="dt" variant="caption" weight="medium" tone="muted">
                      {peakLabel}
                    </Typography>
                    <Typography
                      as="dd"
                      variant="body"
                      weight="semibold"
                      tone={stage.isBottleneck ? "destructive" : "default"}
                      tabular
                    >
                      {stage.timePeak}
                    </Typography>
                  </div>
                  {stage.waitDesign?.preProcessAck && (
                    <div className="bp-drawer-kv sm:col-span-2">
                      <Typography as="dt" variant="caption" weight="medium" tone="muted">
                        {t.waitPreAck}
                      </Typography>
                      <Typography as="dd" variant="body">
                        {stage.waitDesign.preProcessAck}
                      </Typography>
                    </div>
                  )}
                  {stage.waitDesign?.occupiedStrategy && (
                    <div className="bp-drawer-kv sm:col-span-2">
                      <Typography as="dt" variant="caption" weight="medium" tone="muted">
                        {t.waitOccupied}
                      </Typography>
                      <Typography as="dd" variant="body">
                        {stage.waitDesign.occupiedStrategy}
                      </Typography>
                    </div>
                  )}
                  {stage.waitDesign?.explanationCopy && (
                    <div className="bp-drawer-kv sm:col-span-2">
                      <Typography as="dt" variant="caption" weight="medium" tone="muted">
                        {t.waitExplain}
                      </Typography>
                      <Typography as="dd" variant="body">
                        {stage.waitDesign.explanationCopy}
                      </Typography>
                    </div>
                  )}
                  {stage.waitDesign?.completionFeedback && (
                    <div className="bp-drawer-kv sm:col-span-2">
                      <Typography as="dt" variant="caption" weight="medium" tone="muted">
                        {t.waitFeedback}
                      </Typography>
                      <Typography as="dd" variant="body">
                        {stage.waitDesign.completionFeedback}
                      </Typography>
                    </div>
                  )}
                </dl>
              </section>

              {/* Touchpoints & Evidence */}
              <section
                id="drawer-touchpoints-section"
                className="drawer-section flex flex-col gap-3 border-t border-border pt-4"
              >
                <Typography as="h3" variant="caption" weight="bold" tone="muted" className="uppercase">
                  {t.evidenceTitle}
                </Typography>
                <div className="flex flex-col gap-2">
                  <Badge variant="actor-dot" dotClassName="dot-physical" className="self-start">
                    <span>{t.physicalLabel}</span>
                  </Badge>
                  <div className="flex flex-wrap gap-2">
                    {(stage.physicalEvidence || []).length ? (
                      (stage.physicalEvidence || []).map((item, i) => (
                        <Badge key={i} variant="chip">
                          {item}
                        </Badge>
                      ))
                    ) : (
                      <Typography as="span" variant="caption" weight="regular" tone="muted">
                        {t.noneText}
                      </Typography>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Badge variant="actor-dot" dotClassName="dot-digital" className="self-start">
                    <span>{t.digitalLabel}</span>
                  </Badge>
                  <div className="flex flex-wrap gap-2">
                    {(stage.digitalEvidence || []).length ? (
                      (stage.digitalEvidence || []).map((item, i) => (
                        <Badge key={i} variant="chip">
                          {item}
                        </Badge>
                      ))
                    ) : (
                      <Typography as="span" variant="caption" weight="regular" tone="muted">
                        {t.noneText}
                      </Typography>
                    )}
                  </div>
                </div>
              </section>

              {/* Customer Journey */}
              <section
                id="drawer-journey-section"
                className="drawer-section flex flex-col gap-3 border-t border-border pt-4"
              >
                <Typography as="h3" variant="caption" weight="bold" tone="muted" className="uppercase">
                  {t.journeyTitle}
                </Typography>
                {(stage.customerFlows || []).map((fl, fIdx) => (
                  <div key={fIdx} className="flex flex-col gap-2">
                    {fl.label && (
                      <Typography as="div" variant="caption" weight="semibold" tone="primary">
                        {fIdx > 0 && fl.connectorBefore
                          ? `${cleanConnectorText(fl.connectorBefore)} · `
                          : ""}
                        {fl.label}
                      </Typography>
                    )}
                    <ol className="m-0 list-none p-0 flex flex-col gap-2">
                      {(fl.steps || []).map((st, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2">
                          <Typography as="span" variant="body" weight="semibold" tone="muted" tabular>
                            {st.num}.
                          </Typography>
                          <Typography as="span" variant="body">
                            {st.text}
                          </Typography>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </section>

              {/* Frontstage */}
              <section
                id="drawer-frontstage-section"
                className="drawer-section flex flex-col gap-3 border-t border-border pt-4"
              >
                <Typography as="h3" variant="caption" weight="bold" tone="muted" className="uppercase">
                  {t.frontstageTitle}
                </Typography>
                {(stage.frontstageSteps || []).length ? (
                  <div className="flex flex-col gap-3">
                    {(stage.frontstageSteps || []).map((st, i) => (
                      <div key={i} className="editorial-step">
                        <Badge
                          variant="actor-dot"
                          dotClassName={actorDotClass(st.actor, actors)}
                          className="self-start"
                        >
                          <span>{st.actor}</span>
                        </Badge>
                        <Typography as="p" variant="body" tone="secondary">
                          {st.text}
                        </Typography>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Typography as="span" variant="caption" weight="regular" tone="muted">
                    {t.noneText}
                  </Typography>
                )}
              </section>

              {/* Backstage & Support */}
              <section
                id="drawer-backstage-section"
                className="drawer-section flex flex-col gap-3 border-t border-border pt-4"
              >
                <Typography as="h3" variant="caption" weight="bold" tone="muted" className="uppercase">
                  {t.backstageSupportTitle}
                </Typography>
                {(stage.backstageSteps || []).length > 0 && (
                  <div className="flex flex-col gap-2">
                    <Typography as="div" variant="caption" weight="semibold" tone="muted">
                      {t.backstageLabel}
                    </Typography>
                    {(stage.backstageSteps || []).map((st, i) => (
                      <div key={i} className="editorial-step">
                        <Badge
                          variant="actor-dot"
                          dotClassName={actorDotClass(st.actor, actors)}
                          className="self-start"
                        >
                          <span>{st.actor}</span>
                        </Badge>
                        <Typography as="p" variant="body" tone="secondary">
                          {st.text}
                        </Typography>
                      </div>
                    ))}
                  </div>
                )}
                {(stage.support || []).length > 0 && (
                  <div className="flex flex-col gap-2">
                    <Typography as="div" variant="caption" weight="semibold" tone="muted">
                      {t.supportLabel}
                    </Typography>
                    {(stage.support || []).map((sp, i) => (
                      <div key={i} className="editorial-step">
                        <Badge
                          variant="actor-dot"
                          dotClassName={actorDotClass(sp.actor, actors)}
                          className="self-start"
                        >
                          <span>{sp.actor}</span>
                        </Badge>
                        <Typography as="p" variant="body" tone="secondary">
                          {sp.text}
                        </Typography>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Inventory Allocated */}
              <section
                id="drawer-inventory-section"
                className="drawer-section flex flex-col gap-3 border-t border-border pt-4"
              >
                <Typography as="h3" variant="caption" weight="bold" tone="muted" className="uppercase">
                  {t.inventoryAllocatedTitle}
                </Typography>
                {(stage.inventoryMapping || []).length ? (
                  <div className="flex flex-col divide-y divide-border">
                    {(stage.inventoryMapping || []).map((m, i) => {
                      const items = m.items || [];
                      const countLabel = `${items.length} ${
                        items.length === 1 ? t.invCountSingular : t.invCountPlural
                      }`;
                      return (
                        <div key={i} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="actor-dot" dotClassName={actorDotClass(m.actor, actors)}>
                              <span>{m.actor}</span>
                            </Badge>
                            <Typography as="span" variant="body" weight="medium">
                              {m.action}
                            </Typography>
                            {items.length > 0 && (
                              <Badge variant="primary" className="num-cell">
                                {countLabel}
                              </Badge>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {items.map((it, j) => (
                              <Badge key={j} variant="chip">
                                {it}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <Typography as="span" variant="caption" weight="regular" tone="muted">
                    {t.noneText}
                  </Typography>
                )}
              </section>

              {/* Fail Point & Recovery */}
              <section
                id="drawer-recovery-section"
                className="drawer-section flex flex-col gap-3 border-t border-border pt-4"
              >
                <Typography
                  as="h3"
                  variant="caption"
                  weight="bold"
                  tone={
                    stage.failPoint || (stage.failPointsList && stage.failPointsList.length)
                      ? "destructive"
                      : "muted"
                  }
                  className="flex items-center gap-2 uppercase"
                >
                  <SvgIcon name="alert" />
                  <span>{t.failRecoveryTitle}</span>
                </Typography>

                {Array.isArray(stage.failPointsList) && stage.failPointsList.length > 0 ? (
                  <div className="flex flex-col divide-y divide-border">
                    {stage.failPointsList.map((fp, i) => (
                      <div key={i} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="destructive" className="num-cell">
                            #{i + 1}
                          </Badge>
                          <Typography as="span" variant="body" weight="semibold">
                            {fp.title}
                          </Typography>
                        </div>
                        <Typography as="p" variant="body" weight="medium">
                          {fp.failPoint}
                        </Typography>
                        {fp.mitigation && (
                          <Typography as="p" variant="body" tone="secondary">
                            <Typography as="span" variant="body" weight="bold" tone="success">
                              {t.mitigationLabel}
                            </Typography>{" "}
                            {fp.mitigation}
                          </Typography>
                        )}
                        {fp.recovery && (
                          <div className="bp-drawer-callout">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant="actor-dot"
                                dotClassName={actorDotClass(fp.recovery.owner, actors)}
                              >
                                <span>{fp.recovery.owner}</span>
                              </Badge>
                              <Badge variant="destructive">
                                {t.recSla} {fp.recovery.sla}
                              </Badge>
                            </div>
                            <Typography as="p" variant="body">
                              <Typography as="span" variant="body" weight="bold">
                                {t.recAction}
                              </Typography>{" "}
                              {fp.recovery.action}
                            </Typography>
                            {fp.recovery.compensation && (
                              <Typography as="p" variant="body" tone="secondary">
                                <Typography as="span" variant="body" weight="bold">
                                  {t.recComp}
                                </Typography>{" "}
                                {fp.recovery.compensation}
                              </Typography>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Typography as="p" variant="body" weight="medium">
                      {stage.failPoint || "—"}
                    </Typography>
                    {stage.mitigation && (
                      <Typography as="p" variant="body" tone="secondary">
                        <Typography as="span" variant="body" weight="bold" tone="success">
                          {t.mitigationLabel}
                        </Typography>{" "}
                        {stage.mitigation}
                      </Typography>
                    )}
                    {stage.recoveryPlaybook && (
                      <div className="bp-drawer-callout">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="actor-dot"
                            dotClassName={actorDotClass(stage.recoveryPlaybook.owner, actors)}
                          >
                            <span>{stage.recoveryPlaybook.owner}</span>
                          </Badge>
                          <Badge variant="destructive">
                            {t.recSla} {stage.recoveryPlaybook.sla}
                          </Badge>
                        </div>
                        <Typography as="p" variant="body">
                          <Typography as="span" variant="body" weight="bold">
                            {t.recTrigger}
                          </Typography>{" "}
                          {stage.recoveryPlaybook.trigger}
                        </Typography>
                        <Typography as="p" variant="body">
                          <Typography as="span" variant="body" weight="bold">
                            {t.recAction}
                          </Typography>{" "}
                          {stage.recoveryPlaybook.action}
                        </Typography>
                        {stage.recoveryPlaybook.compensation && (
                          <Typography as="p" variant="body" tone="secondary">
                            <Typography as="span" variant="body" weight="bold">
                              {t.recComp}
                            </Typography>{" "}
                            {stage.recoveryPlaybook.compensation}
                          </Typography>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 border-b border-border p-[var(--sheet-pad)]">
              <SheetTitle asChild>
                <Typography as="h2" variant="h3" weight="bold">
                  {t.briefTitle}
                </Typography>
              </SheetTitle>
              <SheetDescription className="sr-only">{t.opContextTitle}</SheetDescription>
              <SheetClose asChild>
                <Button variant="outline" size="icon" aria-label={t.closeDrawer}>
                  <SvgIcon name="x" />
                </Button>
              </SheetClose>
            </div>

            <div
              ref={bodyRef}
              className="flex-1 overflow-y-auto p-[var(--sheet-pad)] flex flex-col gap-6"
            >
              {(data.operationalContext || data.subtitle || data.durationNote || data.stayPhaseNote) && (
                <section className="flex flex-col gap-2">
                  <Typography as="h3" variant="caption" weight="bold" tone="muted" className="uppercase">
                    {t.opContextTitle}
                  </Typography>
                  {(data.operationalContext || data.subtitle) && (
                    <Typography as="p" variant="body" weight="medium">
                      {data.operationalContext || data.subtitle}
                    </Typography>
                  )}
                  {(data.durationNote || data.stayPhaseNote) && (
                    <Typography as="p" variant="body" tone="secondary">
                      {data.durationNote || data.stayPhaseNote}
                    </Typography>
                  )}
                </section>
              )}

              {data.experiencePromise && (
                <section className="flex flex-col gap-3 border-t border-border pt-4">
                  <Typography as="h3" variant="caption" weight="bold" tone="primary" className="uppercase">
                    {t.promiseBadge}
                  </Typography>
                  <Typography as="p" variant="body" weight="semibold">
                    {data.experiencePromise.headline}
                  </Typography>
                  {(data.experiencePromise.pillars || []).length > 0 && (
                    <div className="flex flex-col gap-2">
                      <Typography as="div" variant="caption" weight="semibold" tone="muted">
                        {t.designPillarsLabel}
                      </Typography>
                      <div className="flex flex-wrap gap-2">
                        {(data.experiencePromise.pillars || []).map((p, i) => (
                          <Badge key={i} variant="primary">
                            {p}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {(data.experiencePromise.antiPatterns || []).length > 0 && (
                    <div className="flex flex-col gap-1">
                      <Typography as="div" variant="caption" weight="semibold" tone="muted">
                        {t.antiPatternsLabel}
                      </Typography>
                      {(data.experiencePromise.antiPatterns || []).map((ap, i) => (
                        <Typography key={i} as="p" variant="body" tone="secondary">
                          {ap}
                        </Typography>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {(data.targetPersonas || []).length > 0 && (
                <section className="flex flex-col gap-3 border-t border-border pt-4">
                  <Typography as="h3" variant="caption" weight="bold" tone="muted" className="uppercase">
                    {t.personasTitle}
                  </Typography>
                  <div className="flex flex-col divide-y divide-border">
                    {(data.targetPersonas || []).map((p, i) => (
                      <div key={i} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
                        <Typography as="div" variant="body" weight="semibold">
                          {p.name}
                        </Typography>
                        <Typography as="p" variant="body" tone="secondary">
                          {p.jtbd}
                        </Typography>
                        {p.edgeOutcome && (
                          <Typography as="p" variant="body" tone="secondary">
                            <Typography as="span" variant="body" weight="bold" tone="primary">
                              {t.edgeOutcomePrefix}
                            </Typography>{" "}
                            {p.edgeOutcome}
                          </Typography>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {(data.validationPlan || []).length > 0 && (
                <section className="flex flex-col gap-3 border-t border-border pt-4">
                  <Typography as="h3" variant="caption" weight="bold" tone="muted" className="uppercase">
                    {t.validationPreviewTitle}
                  </Typography>
                  <div className="flex flex-col divide-y divide-border">
                    {(data.validationPlan || []).map((v, i) => {
                      const matched = findStageByLabel(stages, v.stage);
                      return (
                        <div key={i} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                          <div className="flex items-center justify-between gap-2">
                            {matched ? (
                              <Button
                                variant="link"
                                size="inline"
                                onClick={() => onSelectStage(matched.id)}
                              >
                                <span>{v.stage}</span>
                                <SvgIcon name="arrow-right" />
                              </Button>
                            ) : (
                              <Badge variant="ink">{v.stage}</Badge>
                            )}
                            {v.cadence && (
                              <Typography as="span" variant="caption" weight="regular" tone="muted">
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
                            {v.researchQuestion}
                          </Typography>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              <section className="flex flex-col gap-3 border-t border-border pt-4">
                <Typography as="h3" variant="caption" weight="bold" tone="muted" className="uppercase">
                  {t.legendKeyTitle}
                </Typography>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <span className="dash-sample line-interaction" aria-hidden="true" />
                    <Typography as="span" variant="body" tone="secondary">
                      <Typography as="span" variant="body" weight="bold" tone="default">
                        {t.divInteractionTitle}:
                      </Typography>{" "}
                      {t.divInteractionDesc}
                    </Typography>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="dash-sample line-visibility" aria-hidden="true" />
                    <Typography as="span" variant="body" tone="secondary">
                      <Typography as="span" variant="body" weight="bold" tone="default">
                        {t.divVisibilityTitle}:
                      </Typography>{" "}
                      {t.divVisibilityDesc}
                    </Typography>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="dash-sample line-internal" aria-hidden="true" />
                    <Typography as="span" variant="body" tone="secondary">
                      <Typography as="span" variant="body" weight="bold" tone="default">
                        {t.divInternalTitle}:
                      </Typography>{" "}
                      {t.divInternalDesc}
                    </Typography>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="warning">
                      <SvgIcon name="star" />
                      <span>{t.rolePeak}</span>
                    </Badge>
                    <Typography as="span" variant="body" tone="secondary">
                      {t.legendPeakText}
                    </Typography>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="primary">
                      <SvgIcon name="check" />
                      <span>{t.roleEnding}</span>
                    </Badge>
                    <Typography as="span" variant="body" tone="secondary">
                      {t.legendEndingText}
                    </Typography>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">
                      <SvgIcon name="shield" />
                      <span>{t.recoverySlaPrefix}</span>
                    </Badge>
                    <Typography as="span" variant="body" tone="secondary">
                      {t.legendSeverityText}
                    </Typography>
                  </div>
                </div>
              </section>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
