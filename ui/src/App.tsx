import React, { useEffect, useMemo, useRef, useState } from "react";
import type { BlueprintPayload } from "@/lib/types";
import { getUiStrings } from "@/lib/i18n";
import { hasScorecardTab } from "@/lib/helpers";
import {
  exportBlueprintCsv,
  exportBlueprintJson,
  exportBlueprintMarkdown,
} from "@/lib/export";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Toggle } from "@/components/ui/toggle";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Toast } from "@/components/ui/toast";
import { SvgIcon } from "@/components/blueprint/SvgIcon";
import { Topbar } from "@/components/blueprint/Topbar";
import { BlueprintMatrix } from "@/components/blueprint/BlueprintMatrix";
import { InventoryTab } from "@/components/blueprint/InventoryTab";
import { BottlenecksTab } from "@/components/blueprint/BottlenecksTab";
import { ScorecardTab } from "@/components/blueprint/ScorecardTab";
import { InspectorSheet } from "@/components/blueprint/InspectorSheet";

interface AppProps {
  payload: BlueprintPayload;
}

function normalizeLangAlias(raw: string | null, locales: Record<string, unknown>): string | null {
  const code = String(raw || "").trim().toLowerCase();
  if (!code) return null;
  if (locales[code]) return code;
  if (code === "vn" && locales.vi) return "vi";
  if (code === "vi" && locales.vn) return "vn";
  return null;
}

function detectInitialLang(payload: BlueprintPayload): string {
  const locales = payload.locales || {};
  const keys = Object.keys(locales);
  const fallback = locales[payload.defaultLang] ? payload.defaultLang : keys[0] || "en";
  try {
    const params = new URLSearchParams(window.location.search);
    const qHit = normalizeLangAlias(params.get("lang"), locales);
    if (qHit) return qHit;

    const hash = String(window.location.hash || "").replace(/^#\/?/, "");
    const hHit = normalizeLangAlias(hash, locales);
    if (hHit) return hHit;

    const path = String(window.location.pathname || "").replace(/\/+$/, "");
    const lastSeg = path.split("/").pop() || "";
    const pHit = normalizeLangAlias(lastSeg, locales);
    if (pHit) return pHit;
  } catch {
    // ignore URL errors
  }
  return fallback;
}

export const App: React.FC<AppProps> = ({ payload }) => {
  const locales = payload.locales || {};
  const localeKeys = useMemo(() => Object.keys(locales), [locales]);
  const defaultLang = locales[payload.defaultLang] ? payload.defaultLang : localeKeys[0] || "en";

  const [lang, setLang] = useState<string>(() => detectInitialLang(payload));
  const [activeTab, setActiveTab] = useState<string>("blueprint");
  const [mode, setMode] = useState<"offpeak" | "peak">("offpeak");
  const [density, setDensity] = useState<"overview" | "full">("overview");
  const [actorFilter, setActorFilter] = useState<string>("all");
  const [showFailPoints, setShowFailPoints] = useState<boolean>(false);

  const [invSearch, setInvSearch] = useState<string>("");
  const [invCat, setInvCat] = useState<string>("all");
  const [invActor, setInvActor] = useState<string>("all");

  const data = locales[lang] || locales[defaultLang] || {
    title: "Service Blueprint",
    businessModel: "",
    location: "",
    actors: [],
    stages: [],
    inventoryCatalog: [],
    failPoints: [],
  };
  const t = useMemo(() => getUiStrings(lang, data), [lang, data]);
  const stages = data.stages || [];
  const actors = data.actors || [];

  const [selectedStageId, setSelectedStageId] = useState<number | string>(() =>
    stages.length ? stages[0].id : 1,
  );
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerMode, setDrawerMode] = useState<"stage" | "brief">("stage");
  const [drawerSection, setDrawerSection] = useState<string | undefined>(undefined);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showScorecard = hasScorecardTab(data);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = data.title || t.badgeBlueprint;
  }, [lang, data.title, t.badgeBlueprint]);

  useEffect(() => {
    if (!showScorecard && activeTab === "scorecard") {
      setActiveTab("blueprint");
    }
  }, [showScorecard, activeTab]);

  useEffect(() => {
    if (stages.length && !stages.some((st) => String(st.id) === String(selectedStageId))) {
      setSelectedStageId(stages[0].id);
    }
  }, [stages, selectedStageId]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  };

  const handleSwitchLang = (nextLang: string) => {
    const normalized = normalizeLangAlias(nextLang, locales);
    if (!normalized || normalized === lang) return;
    setDrawerOpen(false);
    setLang(normalized);
    setActorFilter("all");
    setInvSearch("");
    setInvCat("all");
    setInvActor("all");
    try {
      if (window.location.protocol !== "file:") {
        const url = new URL(window.location.href);
        url.searchParams.set("lang", normalized === "vi" ? "vn" : normalized);
        window.history.replaceState(null, "", url.toString());
      }
    } catch {
      // ignore history errors
    }
  };

  const openStageDrawer = (stageId: number | string, section?: string) => {
    setSelectedStageId(stageId);
    setDrawerMode("stage");
    setDrawerSection(section);
    setDrawerOpen(true);
  };

  const openBriefDrawer = () => {
    setDrawerMode("brief");
    setDrawerSection(undefined);
    setDrawerOpen(true);
  };

  const jumpToStage = (stageId: number | string) => {
    setActiveTab("blueprint");
    openStageDrawer(stageId);
  };

  const actorOptions = useMemo(
    () =>
      [{ value: "all", label: t.allActors }].concat(
        actors.map((a) => ({ value: a.name, label: a.label || a.name })),
      ),
    [actors, t.allActors],
  );

  const offLabel = data.offPeakLabel || t.defaultOffPeak;
  const peakLabel = data.peakLabel || t.defaultPeak;
  const invCount = (data.inventoryCatalog || []).length;
  const fpCount = (data.failPoints || []).length;
  const scCount = (data.cxScorecard || []).length;

  return (
    <div id="app-shell" data-density={density} className="min-h-screen bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>

      <Topbar
        data={data}
        t={t}
        lang={lang}
        localeKeys={localeKeys}
        mode={mode}
        onSwitchLang={handleSwitchLang}
        onExportPrint={() => window.print()}
        onExportCsv={() => showToast(exportBlueprintCsv(data, lang, t))}
        onExportMd={() => showToast(exportBlueprintMarkdown(data, lang, t))}
        onExportJson={() => showToast(exportBlueprintJson(data, lang, t))}
        onOpenBrief={openBriefDrawer}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <nav
          aria-label={t.navRailLabel}
          className="sticky top-0 z-20 border-b border-border bg-card no-print"
        >
          <div className="bp-wrap flex flex-col gap-3 py-1.5 xl:flex-row xl:items-center xl:justify-between xl:py-0">
            <TabsList>
              <TabsTrigger value="blueprint">
                <span>{t.tabBlueprint}</span>
              </TabsTrigger>
              <TabsTrigger value="inventory">
                <span>{t.tabInventory}</span>
                <Badge variant="neutral" className="num-cell">
                  {invCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="bottlenecks">
                <span>{t.tabBottlenecks}</span>
                <Badge variant="neutral" className="num-cell">
                  {fpCount}
                </Badge>
              </TabsTrigger>
              {showScorecard && (
                <TabsTrigger value="scorecard">
                  <span>{t.tabScorecard}</span>
                  {scCount > 0 && (
                    <Badge variant="neutral" className="num-cell">
                      {scCount}
                    </Badge>
                  )}
                </TabsTrigger>
              )}
            </TabsList>

            {activeTab === "blueprint" && (
              <div
                role="group"
                aria-label={t.controlsGroupLabel}
                className="flex flex-wrap items-center gap-2 pb-1.5 xl:pb-0"
              >
                <ToggleGroup
                  type="single"
                  value={mode}
                  onValueChange={(v) => {
                    if (v === "offpeak" || v === "peak") setMode(v);
                  }}
                  aria-label={t.loadModeLabel}
                >
                  <ToggleGroupItem value="offpeak" tone="primary">
                    {offLabel}
                  </ToggleGroupItem>
                  <ToggleGroupItem value="peak" tone="warning">
                    {peakLabel}
                  </ToggleGroupItem>
                </ToggleGroup>

                <div className="flex items-center gap-1.5">
                  <Select
                    value={actorFilter}
                    options={actorOptions}
                    onValueChange={setActorFilter}
                    ariaLabel={t.filterActorLabel}
                  />
                  {actorFilter !== "all" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActorFilter("all")}
                      aria-label={t.clearActorLabel}
                    >
                      <SvgIcon name="x" />
                      <span>{t.clearFilter}</span>
                    </Button>
                  )}
                </div>

                <Toggle
                  pressed={showFailPoints}
                  onPressedChange={setShowFailPoints}
                  aria-label={t.showFailPoints}
                >
                  <SvgIcon name="alert" />
                  <span>{t.showFailPoints}</span>
                </Toggle>

                <ToggleGroup
                  type="single"
                  value={density}
                  onValueChange={(v) => {
                    if (v === "overview" || v === "full") setDensity(v);
                  }}
                  aria-label={t.densityModeLabel}
                >
                  <ToggleGroupItem value="overview">{t.densityOverview}</ToggleGroupItem>
                  <ToggleGroupItem value="full">{t.densityFull}</ToggleGroupItem>
                </ToggleGroup>
              </div>
            )}
          </div>
        </nav>

        <main id="main-content" className="bp-wrap py-6">
          <TabsContent id="tab-blueprint" value="blueprint">
            <BlueprintMatrix
              stages={stages}
              actors={actors}
              timeUnit={data.timeUnit || "min"}
              mode={mode}
              density={density}
              actorFilter={actorFilter}
              showFailPoints={showFailPoints}
              selectedStageId={selectedStageId}
              t={t}
              onOpenStage={openStageDrawer}
            />
          </TabsContent>

          <TabsContent id="tab-inventory" value="inventory">
            <InventoryTab
              items={data.inventoryCatalog || []}
              actors={actors}
              search={invSearch}
              catFilter={invCat}
              actorFilter={invActor}
              onSearchChange={setInvSearch}
              onCatChange={setInvCat}
              onActorChange={setInvActor}
              onReset={() => {
                setInvSearch("");
                setInvCat("all");
                setInvActor("all");
              }}
              t={t}
            />
          </TabsContent>

          <TabsContent id="tab-bottlenecks" value="bottlenecks">
            <BottlenecksTab data={data} t={t} onJumpToStage={jumpToStage} />
          </TabsContent>

          {showScorecard && (
            <TabsContent id="tab-scorecard" value="scorecard">
              <ScorecardTab data={data} t={t} onJumpToStage={jumpToStage} />
            </TabsContent>
          )}
        </main>
      </Tabs>

      <InspectorSheet
        open={drawerOpen}
        mode={drawerMode}
        stageId={selectedStageId}
        section={drawerSection}
        data={data}
        t={t}
        onOpenChange={setDrawerOpen}
        onSelectStage={(sid, sec) => openStageDrawer(sid, sec)}
      />

      <Toast message={toastMsg} />
    </div>
  );
};
