"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  CallsChart,
  CHART_SERIES,
  SectionCard,
  type ChartSeries,
  type ChartSeriesVisibility,
} from "@/components/dashboard";
import { cn } from "@/lib/utils";
import type { DayStats } from "@dashboard/types";
interface ActivityCardProps {
  data: DayStats[];
}
const ALL_VISIBLE: ChartSeriesVisibility = { calls: true, goal: true, saved: true };
const SERIES_SWATCHES: Record<ChartSeries, string> = {
  calls: "bg-primary/30",
  goal: "bg-primary",
  saved: "bg-warning",
};
export const ActivityCard = ({ data }: ActivityCardProps) => {
  const t = useTranslations("overview.activity");
  const [visibility, setVisibility] = useState<ChartSeriesVisibility>(ALL_VISIBLE);
  const toggleSeries = (series: ChartSeries): void => {
    setVisibility((current) => ({ ...current, [series]: !current[series] }));
  };
  const legend = (
    <div className="flex flex-wrap items-center gap-3">
      {CHART_SERIES.map((series) => (
        <button
          key={series}
          type="button"
          aria-pressed={visibility[series]}
          onClick={() => toggleSeries(series)}
          className="text-muted-foreground aria-pressed:text-foreground flex items-center gap-2 text-sm transition-colors"
        >
          <i
            className={cn(
              "size-2.5 rounded-full",
              SERIES_SWATCHES[series],
              !visibility[series] && "opacity-30"
            )}
          />
          {t(`series.${series}`)}
        </button>
      ))}
    </div>
  );
  return (
    <SectionCard title={t("title")} action={legend}>
      <div className="caption text-muted-foreground flex justify-between">
        <span>{t("axis.calls")}</span>
        <span className="text-warning">{t("axis.savedHours")}</span>
      </div>
      <CallsChart data={data} visibility={visibility} />
    </SectionCard>
  );
};
