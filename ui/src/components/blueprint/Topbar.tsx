import React from "react";
import type { BlueprintLocaleData } from "@/lib/types";
import type { UiStrings } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SvgIcon } from "./SvgIcon";

interface TopbarProps {
  data: BlueprintLocaleData;
  t: UiStrings;
  lang: string;
  localeKeys: string[];
  mode: "offpeak" | "peak";
  onSwitchLang: (lang: string) => void;
  onExportPrint: () => void;
  onExportCsv: () => void;
  onExportMd: () => void;
  onExportJson: () => void;
  onOpenBrief: () => void;
}

function preserveShortHyphenTokens(text: string): string {
  return text.replace(/\b(As|To)-(Is|Be)\b/gi, "$1\u2011$2");
}

export const Topbar: React.FC<TopbarProps> = ({
  data,
  t,
  lang,
  localeKeys,
  mode,
  onSwitchLang,
  onExportPrint,
  onExportCsv,
  onExportMd,
  onExportJson,
  onOpenBrief,
}) => {
  const rawTitle = data.title || t.badgeBlueprint;
  const cleanTitle = preserveShortHyphenTokens(
    rawTitle.replace(/^Service Blueprint\s*[—–:-]\s*/i, "").trim() || rawTitle,
  );
  const metaText = [data.businessModel, data.location].filter(Boolean).join(" · ") || t.badgeBlueprint;
  const kpis = (data.kpis || []).slice(0, 3);
  const ep = data.experiencePromise;
  const personas = data.targetPersonas || [];
  const showPromise = Boolean(ep?.headline || personas.length);

  return (
    <header className="border-b border-border bg-card">
      <div className="bp-wrap py-6 flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between xl:gap-[var(--space-split)]">
        <div className="min-w-0 flex-1 flex flex-col gap-2">
          <Typography
            as="h1"
            variant="h1"
            className="max-md:text-h2"
          >
            {cleanTitle}
          </Typography>
          <Typography
            as="p"
            variant="caption"
            weight="medium"
            tone="muted"
            className="md:truncate"
          >
            {metaText}
          </Typography>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-5 xl:justify-end xl:shrink-0">
          {kpis.length > 0 && (
            <dl className="m-0 flex flex-wrap items-baseline gap-x-6 gap-y-2">
              {kpis.map((k, idx) => {
                const val =
                  mode === "offpeak" ? k.valueOffPeak || "" : k.valuePeak || k.valueOffPeak || "";
                const kpiTone: "default" | "primary" | "warning" =
                  k.accent === "warning"
                    ? "warning"
                    : k.accent === "dynamic"
                      ? mode === "peak"
                        ? "warning"
                        : "primary"
                      : k.accent === "primary"
                        ? "primary"
                        : "default";
                return (
                  <div key={idx} className="flex flex-col gap-1">
                    <Typography
                      as="dt"
                      variant="caption"
                      kpiRole="label"
                      weight="medium"
                      tone="muted"
                    >
                      {k.label}
                    </Typography>
                    <Typography
                      as="dd"
                      variant="h3"
                      kpiRole="value"
                      weight="bold"
                      tabular
                      tone={kpiTone}
                    >
                      {val}
                    </Typography>
                  </div>
                );
              })}
            </dl>
          )}

          <div className="flex items-center gap-2 no-print">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" aria-label={t.exportMenuLabel}>
                  <span>{t.exportLabel}</span>
                  <SvgIcon name="chevron-down" className="text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent variant="compact">
                <DropdownMenuItem onSelect={onExportPrint}>{t.exportPrint}</DropdownMenuItem>
                <DropdownMenuItem onSelect={onExportCsv}>{t.exportCsv}</DropdownMenuItem>
                <DropdownMenuItem onSelect={onExportMd}>{t.exportMd}</DropdownMenuItem>
                <DropdownMenuItem onSelect={onExportJson}>{t.exportJson}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {localeKeys.length > 1 && (
              <ToggleGroup
                type="single"
                value={lang}
                onValueChange={(v) => {
                  if (v) onSwitchLang(v);
                }}
                aria-label={t.langSwitcherLabel}
              >
                {localeKeys.map((code) => (
                  <ToggleGroupItem key={code} value={code}>
                    {code.toUpperCase()}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            )}
          </div>
        </div>
      </div>

      {showPromise && (
        <div className="bp-wrap">
          <section
            aria-label={t.promiseStripLabel}
            className="flex flex-col gap-3 border-t border-border py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 flex-wrap items-center gap-3">
              {ep?.headline && (
                <>
                  <Badge variant="primary">{t.promiseBadge}</Badge>
                  <Typography as="p" variant="body" weight="medium">
                    {ep.headline}
                  </Typography>
                </>
              )}
            </div>
            <Button
              variant="link"
              size="inline"
              onClick={onOpenBrief}
              className="shrink-0 self-start sm:self-auto no-print"
            >
              <span>
                {t.briefBtn}
                {personas.length ? ` (${personas.length})` : ""}
              </span>
              <SvgIcon name="arrow-right" />
            </Button>
          </section>
        </div>
      )}
    </header>
  );
};
