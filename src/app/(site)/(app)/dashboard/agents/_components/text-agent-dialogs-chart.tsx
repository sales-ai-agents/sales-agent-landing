import { WeekBars } from "@/app/(site)/(app)/dashboard/_components/week-bars";
import { formatNumber } from "@/lib/utils";
import type { ChatSeriesPoint } from "@dashboard/types";

interface TextAgentDialogsChartProps {
  series: ChatSeriesPoint[];
}

const CHART_DAYS = 7;

export const TextAgentDialogsChart = ({ series }: TextAgentDialogsChartProps) => {
  const recent = series.slice(-CHART_DAYS);
  const total = recent.reduce((sum, point) => sum + point.conversations, 0);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Діалоги за {CHART_DAYS} днів</span>
        <b className="font-mono">{formatNumber(total)}</b>
      </div>
      <WeekBars days={recent.map(({ date, conversations }) => ({ date, calls: conversations }))} />
    </div>
  );
};
