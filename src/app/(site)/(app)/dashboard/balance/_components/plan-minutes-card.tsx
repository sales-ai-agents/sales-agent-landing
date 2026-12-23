import { useTranslations } from "next-intl";
import { VoiceWave } from "@/components/dashboard";
import { Card } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";

const WAVE_BARS_HERO = 40;

interface PlanMinutesCardProps {
  minutesLeft: number | null;
  minutesLimit: number | null;
  fraction: number;
  minutePriceUsd: number;
  runway: string;
}

export const PlanMinutesCard = ({
  minutesLeft,
  minutesLimit,
  fraction,
  minutePriceUsd,
  runway,
}: PlanMinutesCardProps) => {
  const t = useTranslations("balance.planMinutes");
  const format = useFormatters();

  return (
    <Card className="flex flex-col gap-4 p-8">
      <span className="caption text-muted-foreground">{t("title")}</span>
      <div className="flex items-baseline gap-2">
        <b className="font-heading text-6xl tabular-nums">
          {minutesLeft === null ? "—" : format.number(Math.round(minutesLeft))}
        </b>
        <span className="text-muted-foreground">
          {minutesLimit === null ? "" : `/ ${format.minutes(minutesLimit)}`}
        </span>
      </div>
      <VoiceWave fraction={fraction} bars={WAVE_BARS_HERO} className="h-12" />
      <div className="flex flex-col gap-2 text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted-foreground">{t("whenOut")}</span>
          <b className="tabular-nums">{t("overagePrice", { price: format.usd(minutePriceUsd) })}</b>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted-foreground">{t("runway")}</span>
          <b>{runway}</b>
        </div>
      </div>
    </Card>
  );
};
