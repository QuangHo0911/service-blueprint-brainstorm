import React from "react";
import type { BlueprintActor, InventoryCatalogItem } from "@/lib/types";
import type { UiStrings } from "@/lib/i18n";
import { actorDotClass } from "@/lib/helpers";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface InventoryTabProps {
  items: InventoryCatalogItem[];
  actors: BlueprintActor[];
  search: string;
  catFilter: string;
  actorFilter: string;
  onSearchChange: (v: string) => void;
  onCatChange: (v: string) => void;
  onActorChange: (v: string) => void;
  onReset: () => void;
  t: UiStrings;
}

export const InventoryTab: React.FC<InventoryTabProps> = ({
  items,
  actors,
  search,
  catFilter,
  actorFilter,
  onSearchChange,
  onCatChange,
  onActorChange,
  onReset,
  t,
}) => {
  const q = search.toLowerCase().trim();
  const filtered = items.filter((row) => {
    const matchQ =
      !q ||
      String(row.item || "").toLowerCase().includes(q) ||
      String(row.action || "").toLowerCase().includes(q) ||
      String(row.stage || "").toLowerCase().includes(q);
    const matchCat = catFilter === "all" || row.cat === catFilter;
    const matchActor =
      actorFilter === "all" ||
      String(row.actor || "").toLowerCase().includes(actorFilter.toLowerCase());
    return matchQ && matchCat && matchActor;
  });

  const isFiltered = Boolean(q || catFilter !== "all" || actorFilter !== "all");
  const cats = Array.from(new Set(items.map((r) => r.cat).filter(Boolean)));
  const invActors = Array.from(new Set(items.map((r) => r.actor).filter(Boolean)));

  const catOptions = [{ value: "all", label: t.allCats }].concat(
    cats.map((c) => ({ value: c, label: c })),
  );
  const actorOptions = [{ value: "all", label: t.allActors }].concat(
    invActors.map((a) => ({ value: a, label: a })),
  );

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <Typography as="h2" variant="h2">
            {t.invTitle}
          </Typography>
          <Typography as="p" variant="caption" weight="regular" tone="muted" tabular>
            {isFiltered
              ? `${t.invShowingPrefix} ${filtered.length} ${t.invShowingMid} ${items.length} ${t.invShowingSuffix}`
              : t.invSubtitle}
          </Typography>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <div className="w-full sm:w-56">
            <Input
              type="search"
              inputMode="search"
              autoComplete="off"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.invPlaceholder}
              aria-label={t.invSearchLabel}
            />
          </div>
          <Select
            value={catFilter}
            options={catOptions}
            onValueChange={onCatChange}
            ariaLabel={t.filterCatLabel}
          />
          <Select
            value={actorFilter}
            options={actorOptions}
            onValueChange={onActorChange}
            ariaLabel={t.filterActorLabel}
          />
        </div>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              {t.invCols.map((col, idx) => (
                <TableHead key={idx}>{col}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length ? (
              filtered.map((row, idx) => (
                <TableRow key={idx}>
                  <TableCell data-label={t.invCols[0] || ""} className="font-semibold">
                    {row.item}
                  </TableCell>
                  <TableCell data-label={t.invCols[1] || ""}>
                    <Badge variant="chip" className="whitespace-nowrap">
                      {row.cat}
                    </Badge>
                  </TableCell>
                  <TableCell data-label={t.invCols[2] || ""}>
                    <Badge variant="neutral">
                      <span
                        className={`actor-dot ${actorDotClass(row.actor, actors)}`}
                        aria-hidden="true"
                      />
                      <span>{row.actor}</span>
                    </Badge>
                  </TableCell>
                  <TableCell
                    data-label={t.invCols[3] || ""}
                    className="text-secondary-foreground"
                  >
                    {row.action}
                  </TableCell>
                  <TableCell
                    data-label={t.invCols[4] || ""}
                    className="font-semibold whitespace-nowrap"
                  >
                    {row.stage}
                  </TableCell>
                  <TableCell
                    data-label={t.invCols[5] || ""}
                    className="text-secondary-foreground"
                  >
                    {row.cycle}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6}>
                  <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                    <div className="text-body text-muted-foreground">
                      {t.invEmpty}
                      {search.trim() ? `: "${search.trim()}"` : ""}
                    </div>
                    <Button variant="outline" size="sm" onClick={onReset}>
                      {t.invResetBtn}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
