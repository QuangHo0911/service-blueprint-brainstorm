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
      <SheetContent>
        {mode === "stage" && stage ? (
          <>
            <div className="flex flex-col gap-2 border-b border-border p-[var(--sheet-pad)]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-primary num-cell">
                  <span>{stage.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {idx + 1} / {stages.length}
                  </span>
                </span>
                <div className="flex items-center gap-1.5">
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
              <SheetTitle className="m-0 text-h3 font-bold text-foreground">
                {cleanStageTitle(stage.name)}
                {stage.en ? ` (${stage.en})` : ""}
              </SheetTitle>
              <SheetDescription className="sr-only">{stage.goal}</SheetDescription>
            </div>

            <div
              ref={bodyRef}
              className="flex-1 overflow-y-auto p-[var(--sheet-pad)] flex flex-col gap-6"
            >
              {/* Goal */}
              <section className="drawer-section flex flex-col gap-2">
                <h3 className="m-0 text-caption font-bold uppercase tracking-wide text-primary">
                  {t.goalAtStage}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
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
                <p className="m-0 text-body font-medium text-foreground">{stage.goal}</p>
                {stage.emotionNote && (
                  <p className="m-0 text-body text-secondary-foreground">{stage.emotionNote}</p>
                )}
              </section>

              {/* KPIs & Wait Design */}
              <section className="drawer-section flex flex-col gap-2 border-t border-border pt-4">
                <h3 className="m-0 flex items-center gap-1.5 text-caption font-bold uppercase tracking-wide text-muted-foreground">
                  <SvgIcon name="clock" />
                  <span>{t.kpisAndWaitTitle}</span>
                </h3>
                <dl className="m-0 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-md border border-border bg-subtle p-2.5">
                    <dt className="text-caption font-medium text-muted-foreground">{offLabel}</dt>
                    <dd className="m-0 pt-0.5 text-body font-semibold text-foreground num-cell">
                      {stage.timeOffPeak}
                    </dd>
                  </div>
                  <div className="rounded-md border border-border bg-subtle p-2.5">
                    <dt className="text-caption font-medium text-muted-foreground">{peakLabel}</dt>
                    <dd
                      className={`m-0 pt-0.5 text-body font-semibold num-cell ${
                        stage.isBottleneck ? "text-destructive" : "text-foreground"
                      }`}
                    >
                      {stage.timePeak}
                    </dd>
                  </div>
                  {stage.waitDesign?.preProcessAck && (
                    <div className="rounded-md border border-border bg-subtle p-2.5 sm:col-span-2">
                      <dt className="text-caption font-medium text-muted-foreground">{t.waitPreAck}</dt>
                      <dd className="m-0 pt-0.5 text-body text-foreground">
                        {stage.waitDesign.preProcessAck}
                      </dd>
                    </div>
                  )}
                  {stage.waitDesign?.occupiedStrategy && (
                    <div className="rounded-md border border-border bg-subtle p-2.5 sm:col-span-2">
                      <dt className="text-caption font-medium text-muted-foreground">
                        {t.waitOccupied}
                      </dt>
                      <dd className="m-0 pt-0.5 text-body text-foreground">
                        {stage.waitDesign.occupiedStrategy}
                      </dd>
                    </div>
                  )}
                  {stage.waitDesign?.explanationCopy && (
                    <div className="rounded-md border border-border bg-subtle p-2.5 sm:col-span-2">
                      <dt className="text-caption font-medium text-muted-foreground">{t.waitExplain}</dt>
                      <dd className="m-0 pt-0.5 text-body text-foreground">
                        {stage.waitDesign.explanationCopy}
                      </dd>
                    </div>
                  )}
                  {stage.waitDesign?.completionFeedback && (
                    <div className="rounded-md border border-border bg-subtle p-2.5 sm:col-span-2">
                      <dt className="text-caption font-medium text-muted-foreground">
                        {t.waitFeedback}
                      </dt>
                      <dd className="m-0 pt-0.5 text-body text-foreground">
                        {stage.waitDesign.completionFeedback}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>

              {/* Touchpoints & Evidence */}
              <section
                id="drawer-touchpoints-section"
                className="drawer-section flex flex-col gap-3 border-t border-border pt-4"
              >
                <h3 className="m-0 text-caption font-bold uppercase tracking-wide text-muted-foreground">
                  {t.evidenceTitle}
                </h3>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-caption font-semibold text-foreground">
                    <span className="actor-dot dot-physical" aria-hidden="true" />
                    <span>{t.physicalLabel}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(stage.physicalEvidence || []).length ? (
                      (stage.physicalEvidence || []).map((item, i) => (
                        <Badge key={i} variant="chip">
                          {item}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-caption text-muted-foreground">{t.noneText}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-caption font-semibold text-foreground">
                    <span className="actor-dot dot-digital" aria-hidden="true" />
                    <span>{t.digitalLabel}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(stage.digitalEvidence || []).length ? (
                      (stage.digitalEvidence || []).map((item, i) => (
                        <Badge key={i} variant="chip">
                          {item}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-caption text-muted-foreground">{t.noneText}</span>
                    )}
                  </div>
                </div>
              </section>

              {/* Customer Journey */}
              <section
                id="drawer-journey-section"
                className="drawer-section flex flex-col gap-3 border-t border-border pt-4"
              >
                <h3 className="m-0 text-caption font-bold uppercase tracking-wide text-muted-foreground">
                  {t.journeyTitle}
                </h3>
                {(stage.customerFlows || []).map((fl, fIdx) => (
                  <div key={fIdx} className="flex flex-col gap-1.5">
                    {fl.label && (
                      <div className="text-caption font-semibold text-primary">
                        {fIdx > 0 && fl.connectorBefore
                          ? `${cleanConnectorText(fl.connectorBefore)} · `
                          : ""}
                        {fl.label}
                      </div>
                    )}
                    <ol className="m-0 list-none p-0 flex flex-col gap-1.5">
                      {(fl.steps || []).map((st, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-1.5 text-body">
                          <span className="font-semibold text-muted-foreground num-cell">
                            {st.num}.
                          </span>
                          <span>{st.text}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </section>

              {/* Frontstage */}
              <section
                id="drawer-frontstage-section"
                className="drawer-section flex flex-col gap-2.5 border-t border-border pt-4"
              >
                <h3 className="m-0 text-caption font-bold uppercase tracking-wide text-muted-foreground">
                  {t.frontstageTitle}
                </h3>
                {(stage.frontstageSteps || []).length ? (
                  <div className="flex flex-col gap-2.5">
                    {(stage.frontstageSteps || []).map((st, i) => (
                      <div key={i} className="editorial-step">
                        <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-foreground">
                          <span
                            className={`actor-dot ${actorDotClass(st.actor, actors)}`}
                            aria-hidden="true"
                          />
                          <span>{st.actor}</span>
                        </span>
                        <p className="m-0 text-body text-secondary-foreground">{st.text}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="text-caption text-muted-foreground">{t.noneText}</span>
                )}
              </section>

              {/* Backstage & Support */}
              <section
                id="drawer-backstage-section"
                className="drawer-section flex flex-col gap-3 border-t border-border pt-4"
              >
                <h3 className="m-0 text-caption font-bold uppercase tracking-wide text-muted-foreground">
                  {t.backstageSupportTitle}
                </h3>
                {(stage.backstageSteps || []).length > 0 && (
                  <div className="flex flex-col gap-2">
                    <div className="text-caption font-semibold text-muted-foreground">
                      {t.backstageLabel}
                    </div>
                    {(stage.backstageSteps || []).map((st, i) => (
                      <div key={i} className="editorial-step">
                        <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-foreground">
                          <span
                            className={`actor-dot ${actorDotClass(st.actor, actors)}`}
                            aria-hidden="true"
                          />
                          <span>{st.actor}</span>
                        </span>
                        <p className="m-0 text-body text-secondary-foreground">{st.text}</p>
                      </div>
                    ))}
                  </div>
                )}
                {(stage.support || []).length > 0 && (
                  <div className="flex flex-col gap-2">
                    <div className="text-caption font-semibold text-muted-foreground">
                      {t.supportLabel}
                    </div>
                    {(stage.support || []).map((sp, i) => (
                      <div key={i} className="editorial-step">
                        <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-foreground">
                          <span
                            className={`actor-dot ${actorDotClass(sp.actor, actors)}`}
                            aria-hidden="true"
                          />
                          <span>{sp.actor}</span>
                        </span>
                        <p className="m-0 text-body text-secondary-foreground">{sp.text}</p>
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
                <h3 className="m-0 text-caption font-bold uppercase tracking-wide text-muted-foreground">
                  {t.inventoryAllocatedTitle}
                </h3>
                {(stage.inventoryMapping || []).length ? (
                  <div className="flex flex-col divide-y divide-border">
                    {(stage.inventoryMapping || []).map((m, i) => {
                      const items = m.items || [];
                      const countLabel = `${items.length} ${
                        items.length === 1 ? t.invCountSingular : t.invCountPlural
                      }`;
                      return (
                        <div key={i} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
                          <div className="flex flex-wrap items-center gap-2 text-body">
                            <Badge variant="neutral">
                              <span
                                className={`actor-dot ${actorDotClass(m.actor, actors)}`}
                                aria-hidden="true"
                              />
                              <span>{m.actor}</span>
                            </Badge>
                            <span className="font-medium text-foreground">{m.action}</span>
                            {items.length > 0 && (
                              <Badge variant="primary" className="num-cell">
                                {countLabel}
                              </Badge>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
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
                  <span className="text-caption text-muted-foreground">{t.noneText}</span>
                )}
              </section>

              {/* Fail Point & Recovery */}
              <section
                id="drawer-recovery-section"
                className="drawer-section flex flex-col gap-3 border-t border-border pt-4"
              >
                <h3
                  className={`m-0 flex items-center gap-1.5 text-caption font-bold uppercase tracking-wide ${
                    stage.failPoint || (stage.failPointsList && stage.failPointsList.length)
                      ? "text-destructive"
                      : "text-muted-foreground"
                  }`}
                >
                  <SvgIcon name="alert" />
                  <span>{t.failRecoveryTitle}</span>
                </h3>

                {Array.isArray(stage.failPointsList) && stage.failPointsList.length > 0 ? (
                  <div className="flex flex-col divide-y divide-border">
                    {stage.failPointsList.map((fp, i) => (
                      <div key={i} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="destructive" className="num-cell">
                            #{i + 1}
                          </Badge>
                          <span className="text-body font-semibold text-foreground">{fp.title}</span>
                        </div>
                        <p className="m-0 text-body font-medium text-foreground">{fp.failPoint}</p>
                        {fp.mitigation && (
                          <p className="m-0 text-body text-secondary-foreground">
                            <strong className="text-success">{t.mitigationLabel}</strong>{" "}
                            {fp.mitigation}
                          </p>
                        )}
                        {fp.recovery && (
                          <div className="flex flex-col gap-1.5 rounded-md border border-destructive-border bg-destructive-soft p-3 text-body">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="neutral">
                                <span
                                  className={`actor-dot ${actorDotClass(fp.recovery.owner, actors)}`}
                                  aria-hidden="true"
                                />
                                <span>{fp.recovery.owner}</span>
                              </Badge>
                              <Badge variant="destructive">
                                {t.recSla} {fp.recovery.sla}
                              </Badge>
                            </div>
                            <p className="m-0 text-foreground">
                              <strong>{t.recAction}</strong> {fp.recovery.action}
                            </p>
                            {fp.recovery.compensation && (
                              <p className="m-0 text-secondary-foreground">
                                <strong>{t.recComp}</strong> {fp.recovery.compensation}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <p className="m-0 text-body font-medium text-foreground">
                      {stage.failPoint || "—"}
                    </p>
                    {stage.mitigation && (
                      <p className="m-0 text-body text-secondary-foreground">
                        <strong className="text-success">{t.mitigationLabel}</strong>{" "}
                        {stage.mitigation}
                      </p>
                    )}
                    {stage.recoveryPlaybook && (
                      <div className="flex flex-col gap-1.5 rounded-md border border-destructive-border bg-destructive-soft p-3 text-body">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="neutral">
                            <span
                              className={`actor-dot ${actorDotClass(
                                stage.recoveryPlaybook.owner,
                                actors,
                              )}`}
                              aria-hidden="true"
                            />
                            <span>{stage.recoveryPlaybook.owner}</span>
                          </Badge>
                          <Badge variant="destructive">
                            {t.recSla} {stage.recoveryPlaybook.sla}
                          </Badge>
                        </div>
                        <p className="m-0 text-foreground">
                          <strong>{t.recTrigger}</strong> {stage.recoveryPlaybook.trigger}
                        </p>
                        <p className="m-0 text-foreground">
                          <strong>{t.recAction}</strong> {stage.recoveryPlaybook.action}
                        </p>
                        {stage.recoveryPlaybook.compensation && (
                          <p className="m-0 text-secondary-foreground">
                            <strong>{t.recComp}</strong> {stage.recoveryPlaybook.compensation}
                          </p>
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
              <SheetTitle className="m-0 text-h3 font-bold text-foreground">
                {t.briefTitle}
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
                  <h3 className="m-0 text-caption font-bold uppercase tracking-wide text-muted-foreground">
                    {t.opContextTitle}
                  </h3>
                  {(data.operationalContext || data.subtitle) && (
                    <p className="m-0 text-body font-medium text-foreground">
                      {data.operationalContext || data.subtitle}
                    </p>
                  )}
                  {(data.durationNote || data.stayPhaseNote) && (
                    <p className="m-0 text-body text-secondary-foreground">
                      {data.durationNote || data.stayPhaseNote}
                    </p>
                  )}
                </section>
              )}

              {data.experiencePromise && (
                <section className="flex flex-col gap-3 border-t border-border pt-4">
                  <h3 className="m-0 text-caption font-bold uppercase tracking-wide text-primary">
                    {t.promiseBadge}
                  </h3>
                  <p className="m-0 text-body font-semibold text-foreground">
                    {data.experiencePromise.headline}
                  </p>
                  {(data.experiencePromise.pillars || []).length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      <div className="text-caption font-semibold text-muted-foreground">
                        {t.designPillarsLabel}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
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
                      <div className="text-caption font-semibold text-muted-foreground">
                        {t.antiPatternsLabel}
                      </div>
                      {(data.experiencePromise.antiPatterns || []).map((ap, i) => (
                        <p key={i} className="m-0 text-body text-secondary-foreground">
                          {ap}
                        </p>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {(data.targetPersonas || []).length > 0 && (
                <section className="flex flex-col gap-3 border-t border-border pt-4">
                  <h3 className="m-0 text-caption font-bold uppercase tracking-wide text-muted-foreground">
                    {t.personasTitle}
                  </h3>
                  <div className="flex flex-col divide-y divide-border">
                    {(data.targetPersonas || []).map((p, i) => (
                      <div key={i} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0">
                        <div className="text-body font-semibold text-foreground">{p.name}</div>
                        <p className="m-0 text-body text-secondary-foreground">{p.jtbd}</p>
                        {p.edgeOutcome && (
                          <p className="m-0 text-body text-secondary-foreground">
                            <strong className="text-primary">{t.edgeOutcomePrefix}</strong>{" "}
                            {p.edgeOutcome}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {(data.validationPlan || []).length > 0 && (
                <section className="flex flex-col gap-3 border-t border-border pt-4">
                  <h3 className="m-0 text-caption font-bold uppercase tracking-wide text-muted-foreground">
                    {t.validationPreviewTitle}
                  </h3>
                  <div className="flex flex-col divide-y divide-border">
                    {(data.validationPlan || []).map((v, i) => {
                      const matched = findStageByLabel(stages, v.stage);
                      return (
                        <div key={i} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                          <div className="flex items-center justify-between gap-2">
                            {matched ? (
                              <Button
                                variant="link"
                                size="sm"
                                onClick={() => onSelectStage(matched.id)}
                                className="h-auto px-0 text-caption"
                              >
                                <span>{v.stage}</span>
                                <SvgIcon name="arrow-right" />
                              </Button>
                            ) : (
                              <Badge variant="ink">{v.stage}</Badge>
                            )}
                            {v.cadence && (
                              <span className="text-caption text-muted-foreground">{v.cadence}</span>
                            )}
                          </div>
                          <p className="m-0 text-body text-secondary-foreground">
                            <strong className="text-foreground">{t.valSignal}</strong>{" "}
                            {v.dropOffSignal}
                          </p>
                          <p className="m-0 text-body text-secondary-foreground">
                            {v.researchQuestion}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              <section className="flex flex-col gap-2.5 border-t border-border pt-4">
                <h3 className="m-0 text-caption font-bold uppercase tracking-wide text-muted-foreground">
                  {t.legendKeyTitle}
                </h3>
                <div className="flex flex-col gap-2 text-body text-secondary-foreground">
                  <div className="flex items-center gap-2.5">
                    <span className="dash-sample line-interaction" aria-hidden="true" />
                    <span>
                      <strong className="text-foreground">{t.divInteractionTitle}:</strong>{" "}
                      {t.divInteractionDesc}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="dash-sample line-visibility" aria-hidden="true" />
                    <span>
                      <strong className="text-foreground">{t.divVisibilityTitle}:</strong>{" "}
                      {t.divVisibilityDesc}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="dash-sample line-internal" aria-hidden="true" />
                    <span>
                      <strong className="text-foreground">{t.divInternalTitle}:</strong>{" "}
                      {t.divInternalDesc}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="warning">
                      <SvgIcon name="star" />
                      <span>{t.rolePeak}</span>
                    </Badge>
                    <span>{t.legendPeakText}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="primary">
                      <SvgIcon name="check" />
                      <span>{t.roleEnding}</span>
                    </Badge>
                    <span>{t.legendEndingText}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">
                      <SvgIcon name="shield" />
                      <span>{t.recoverySlaPrefix}</span>
                    </Badge>
                    <span>{t.legendSeverityText}</span>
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
