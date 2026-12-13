import type { BlueprintLocaleData } from "./types";
import type { UiStrings } from "./i18n";

function csvCell(v: unknown): string {
  return `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
}

function triggerDownload(filename: string, mime: string, content: string): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

export function exportBlueprintCsv(data: BlueprintLocaleData, lang: string, t: UiStrings): string {
  const rows: string[][] = [["Section", "Stage/Code", "Title/Metric", "Owner/Target", "Details"]];
  (data.stages || []).forEach((s) => {
    rows.push([
      "Stage",
      s.code,
      s.name,
      s.cxRole || "hygiene",
      `${s.goal} | Off-peak: ${s.timeOffPeak} | Peak: ${s.timePeak}`,
    ]);
  });
  (data.inventoryCatalog || []).forEach((r) => {
    rows.push(["Inventory", r.stage, r.item, r.actor, `${r.cat} | ${r.action} | ${r.cycle}`]);
  });
  (data.cxScorecard || []).forEach((m) => {
    rows.push([
      "Scorecard",
      m.category || "KPI",
      m.metric,
      m.target,
      `Baseline: ${m.baseline || "—"} | Cadence: ${m.cadence || "—"}`,
    ]);
  });
  const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
  triggerDownload(`service-blueprint-${lang}.csv`, "text/csv", csv);
  return `${t.exportedCsv} (${rows.length - 1})`;
}

export function exportBlueprintMarkdown(data: BlueprintLocaleData, lang: string, t: UiStrings): string {
  const out: string[] = [`# ${data.title || "Service Blueprint"}`, "", data.subtitle || ""];
  if (data.experiencePromise?.headline) {
    out.push("", `**${t.promiseBadge}:** ${data.experiencePromise.headline}`);
  }
  out.push("", "## Stages");
  (data.stages || []).forEach((s) => {
    out.push(
      `### ${s.code} — ${s.name}`,
      `- Goal: ${s.goal}`,
      `- Off-peak: ${s.timeOffPeak} | Peak: ${s.timePeak}`,
    );
    if (s.cxRole || s.emotion != null) {
      out.push(`- CX Role: ${s.cxRole || "—"} | Emotion: ${s.emotion != null ? `${s.emotion}/5` : "—"}`);
    }
    if (s.recoveryPlaybook) {
      out.push(
        `- Recovery (${s.recoveryPlaybook.owner}, ${s.recoveryPlaybook.sla}): ${s.recoveryPlaybook.action}`,
      );
    }
  });
  if ((data.cxScorecard || []).length) {
    out.push("", "## CX Scorecard");
    (data.cxScorecard || []).forEach((m) =>
      out.push(`- **${m.metric}**: Target ${m.target} (Baseline: ${m.baseline || "—"})`),
    );
  }
  triggerDownload(`service-blueprint-${lang}.md`, "text/markdown", out.join("\n"));
  return t.exportedMd;
}

export function exportBlueprintJson(data: BlueprintLocaleData, lang: string, t: UiStrings): string {
  triggerDownload(`service-blueprint-${lang}.json`, "application/json", JSON.stringify(data, null, 2));
  return t.exportedJson;
}
