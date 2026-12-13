import type { BlueprintActor, BlueprintLocaleData, BlueprintStage } from "./types";

export function hasCxMatrixRow(stages: BlueprintStage[]): boolean {
  return stages.some(
    (st) => Boolean(st.cxRole) || st.emotion != null || Boolean(st.peakEndTag),
  );
}

export function hasScorecardTab(data: BlueprintLocaleData): boolean {
  const hasSc = (data.cxScorecard || []).length > 0;
  const hasVal = (data.validationPlan || []).length > 0;
  const hasRec = (data.stages || []).some((st) => Boolean(st.recoveryPlaybook));
  return hasSc || hasVal || hasRec;
}

export function matchesActorFilter(actorName: string, filter: string): boolean {
  if (!filter || filter === "all") return true;
  const a = String(actorName || "").trim().toLowerCase();
  const f = String(filter || "").trim().toLowerCase();
  if (!a) return false;
  return a === f || a.includes(f) || f.includes(a);
}

export function actorDotClass(actorName: string, actors: BlueprintActor[]): string {
  const target = String(actorName || "").trim().toLowerCase();
  const found = actors.find((a) => {
    const an = String(a.name || "").trim().toLowerCase();
    return an === target || (target.length >= 2 && (an.includes(target) || target.includes(an)));
  });
  const col = found?.color || "c1";
  const map: Record<string, string> = {
    c1: "dot-c1",
    c2: "dot-c2",
    c3: "dot-c3",
    c4: "dot-c4",
    c5: "dot-c5",
    c6: "dot-c6",
    primary: "dot-c5",
    success: "dot-c2",
    warning: "dot-c5",
    error: "dot-c1",
  };
  return map[col] || "dot-c1";
}

export function findStageByLabel(
  stages: BlueprintStage[],
  label: string,
): BlueprintStage | null {
  const txt = String(label || "").trim();
  if (!txt) return null;
  const exact = stages.find(
    (st) => String(st.code || "").trim().toLowerCase() === txt.toLowerCase(),
  );
  if (exact) return exact;
  const sorted = [...stages].sort(
    (a, b) => String(b.code || "").length - String(a.code || "").length,
  );
  return (
    sorted.find((st) => {
      const code = String(st.code || "").trim();
      if (!code) return false;
      const escaped = code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`^${escaped}(?:\\b|[\\s•–—-])`, "i").test(txt);
    }) || null
  );
}
