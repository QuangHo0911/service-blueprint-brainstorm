import React, { useRef, useState } from "react";
import { ONTOLOGY } from "./ontology";
import { Badge } from "@/components/ui/badge";
import { Toast } from "@/components/ui/toast";
import { Typography } from "@/components/ui/typography";
import { OverviewPage } from "./pages/OverviewPage";
import { ColorsPage } from "./pages/ColorsPage";
import { TypographyPage } from "./pages/TypographyPage";
import { ComponentsPage } from "./pages/ComponentsPage";
import { ArchitecturePage } from "./pages/ArchitecturePage";
import { FlowsGatesPage } from "./pages/FlowsGatesPage";
import { GovernancePage } from "./pages/GovernancePage";

interface NavItem {
  id: string;
  label: string;
  group: "Foundations" | "Library" | "Ontology";
}

const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", group: "Foundations" },
  { id: "colors", label: "Colors (3-Tier)", group: "Foundations" },
  { id: "typography", label: "Typography & Scale", group: "Foundations" },
  { id: "components", label: "Components", group: "Library" },
  { id: "architecture", label: "Patterns, Slots & Hierarchy", group: "Ontology" },
  { id: "flows", label: "Flows & Gates", group: "Ontology" },
  { id: "governance", label: "Rules & Rulings", group: "Ontology" },
];

const GROUPS: ("Foundations" | "Library" | "Ontology")[] = [
  "Foundations",
  "Library",
  "Ontology",
];

export const StorybookApp: React.FC = () => {
  const [page, setPage] = useState<string>("overview");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setToastMsg(null), 2200);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row">
      {/* Left Sidebar (Desktop) / Top Navigation (Mobile) */}
      <aside className="w-full lg:w-64 lg:shrink-0 border-b lg:border-b-0 lg:border-r border-border bg-card lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="p-5 border-b border-border flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-primary" aria-hidden="true" />
            <Typography as="span" variant="caption" weight="bold" tone="primary">
              DESIGN SYSTEM STORYBOOK
            </Typography>
          </div>
          <Typography as="div" variant="h3" weight="bold">
            Service Blueprint
          </Typography>
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <Badge variant="primary">v{ONTOLOGY.ontologyMeta.version}</Badge>
            <Badge variant="neutral">shadcn/ui + Blue</Badge>
          </div>
        </div>

        <nav aria-label="Storybook navigation" className="p-3 flex flex-col gap-4">
          {GROUPS.map((grp) => (
            <div key={grp} className="flex flex-col gap-1">
              <Typography
                as="span"
                variant="caption"
                tone="muted"
                className="px-2.5 py-1 uppercase"
              >
                {grp}
              </Typography>
              <div className="flex flex-row lg:flex-col gap-1 overflow-x-auto">
                {NAV_ITEMS.filter((i) => i.group === grp).map((item) => {
                  const active = page === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setPage(item.id);
                        window.scrollTo({ top: 0 });
                      }}
                      className={`whitespace-nowrap text-left rounded-md px-3 py-2 text-caption cursor-pointer transition-colors touch-target ${
                        active
                          ? "bg-accent text-accent-foreground font-bold border border-accent-border"
                          : "text-secondary-foreground font-medium border border-transparent hover-surface"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content Canvas */}
      <main className="flex-1 min-w-0 p-5 md:p-8 max-w-6xl">
        {page === "overview" && <OverviewPage onNavigate={setPage} />}
        {page === "colors" && <ColorsPage onCopy={showToast} />}
        {page === "typography" && <TypographyPage />}
        {page === "components" && <ComponentsPage onToast={showToast} />}
        {page === "architecture" && <ArchitecturePage />}
        {page === "flows" && <FlowsGatesPage />}
        {page === "governance" && <GovernancePage />}
      </main>

      <Toast message={toastMsg} />
    </div>
  );
};
