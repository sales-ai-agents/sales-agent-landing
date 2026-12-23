import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge, Button, Card, buttonVariants } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import { cn } from "@/lib/utils";

interface BalanceHeroProps {
  balanceUsd: number;
  extraMinutes: number;
  extraNumbers: number;
  extraNumberPriceUsd: number;
  onTopUp: () => void;
}

export const BalanceHero = ({
  balanceUsd,
  extraMinutes,
  extraNumbers,
  extraNumberPriceUsd,
  onTopUp,
}: BalanceHeroProps) => {
  const t = useTranslations("balance.hero");
  const format = useFormatters();

  return (
    <Card className="bg-primary text-primary-foreground flex flex-col gap-6 p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="caption text-primary-foreground/70">{t("title")}</span>
        <Badge className="bg-primary-foreground/15 text-primary-foreground">{t("badge")}</Badge>
      </div>
      <b className="font-heading text-6xl tabular-nums">{format.usd(balanceUsd)}</b>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <span className="caption text-primary-foreground/70">{t("extraMinutes")}</span>
          <b className="text-lg tabular-nums">≈ {format.minutes(extraMinutes)}</b>
        </div>
        <div className="flex flex-col gap-1">
          <span className="caption text-primary-foreground/70">{t("extraNumbers")}</span>
          <b className="text-lg tabular-nums">
            {format.number(extraNumbers)} × {format.usd(extraNumberPriceUsd)}
          </b>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button className="bg-card text-primary hover:bg-card/90" onClick={onTopUp}>
          <Plus aria-hidden="true" />
          {t("topUp")}
        </Button>
        <a
          href="#history"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25"
          )}
        >
          {t("history")}
        </a>
      </div>
    </Card>
  );
};
