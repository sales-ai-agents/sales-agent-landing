import type { ReactNode } from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import { VoiceWave } from "@/components/dashboard";
import { Card } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import type { BalanceResponse, StatsResponse } from "@dashboard/types";
const WAVE_BARS = 36;
interface MinutesTileProps {
  stats: StatsResponse;
  balance: BalanceResponse | undefined;
}
const renderLimit = (chunks: ReactNode): ReactNode => (
  <small className="text-muted-foreground text-base">{chunks}</small>
);
export const MinutesTile = ({ stats, balance }: MinutesTileProps) => {
  const t = useTranslations("overview.minutes");
  const format = useFormatters();
  const usedFraction = stats.minutes_limit > 0 ? stats.minutes_used / stats.minutes_limit : 0;
  const isExhausted = stats.minutes_left <= 0;
  const minutesLeft = format.number(Math.round(stats.minutes_left));
  const runway =
    stats.minutes_runway_days === null
      ? t("runwayUnknown")
      : t("runway", { count: Math.round(stats.minutes_runway_days) });
  return (
    <Card className="from-card to-primary/50 flex flex-col gap-2 bg-linear-to-br p-6">
      <div className="flex items-center gap-2">
        <span className="bg-primary/10 text-primary grid size-10 place-items-center rounded-xl">
          <Clock className="size-5" aria-hidden="true" />
        </span>
        <span className="caption text-muted-foreground">{t("caption")}</span>
      </div>
      <div className="font-heading text-4xl tabular-nums">
        {t.rich("usage", {
          used: format.number(Math.round(stats.minutes_used)),
          limit: format.number(stats.minutes_limit),
          small: renderLimit,
        })}
      </div>
      <VoiceWave fraction={usedFraction} bars={WAVE_BARS} />
      <span className="text-muted-foreground text-sm">
        {t(stats.trial ? "leftTrial" : "left", { minutes: minutesLeft })}
        <br />
        {isExhausted && balance
          ? t("overage", { price: format.usd(balance.minute_price_usd) })
          : runway}
      </span>
      <Link className="text-primary text-sm font-medium hover:underline" href="/dashboard/balance">
        {t("topUp")}
      </Link>
    </Card>
  );
};
