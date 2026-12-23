import Link from "next/link";
import { ArrowRight, CardSim, Clock, Grid3x3, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import { LowBalanceAlert } from "./low-balance-alert";

interface SpendHeadProps {
  icon: LucideIcon;
  title: string;
  description: string;
  price: string;
  priceNote: string;
}

const SpendHead = ({ icon: Icon, title, description, price, priceNote }: SpendHeadProps) => (
  <div className="flex flex-wrap items-start gap-4">
    <span className="bg-primary/10 text-primary grid size-11 shrink-0 place-items-center rounded-full">
      <Icon className="size-5" aria-hidden="true" />
    </span>
    <span className="flex min-w-48 flex-1 flex-col gap-1">
      <b className="font-heading text-lg">{title}</b>
      <span className="text-muted-foreground text-sm">{description}</span>
    </span>
    <span className="flex flex-col items-end">
      <b className="font-heading text-2xl tabular-nums">{price}</b>
      <span className="caption text-muted-foreground">{priceNote}</span>
    </span>
  </div>
);

interface SpendOptionsProps {
  minutePriceUsd: number;
  extraNumberPriceUsd: number;
  alertBelowUsd: number;
  alertOptionsUsd: number[];
}

export const SpendOptions = ({
  minutePriceUsd,
  extraNumberPriceUsd,
  alertBelowUsd,
  alertOptionsUsd,
}: SpendOptionsProps) => {
  const t = useTranslations("balance.spend");
  const format = useFormatters();

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="flex flex-col gap-5 p-6">
        <SpendHead
          icon={Clock}
          title={t("minutes.title")}
          description={t("minutes.description")}
          price={format.usd(minutePriceUsd)}
          priceNote={t("minutes.priceNote")}
        />
        <LowBalanceAlert current={alertBelowUsd} options={alertOptionsUsd} />
      </Card>
      <Card className="hover:ring-primary/30 flex flex-col gap-5 p-6 transition-shadow">
        <Link href="/dashboard/numbers" className="flex flex-1 flex-col gap-5">
          <SpendHead
            icon={CardSim}
            title={t("number.title")}
            description={t("number.description")}
            price={format.usd(extraNumberPriceUsd)}
            priceNote={t("number.priceNote")}
          />
          <span className="border-border mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm">
            <span className="text-muted-foreground flex items-center gap-2">
              <Grid3x3 className="size-4" aria-hidden="true" />
              {t("numbersLink")}
            </span>
            <span className="text-primary flex items-center gap-1 font-medium">
              {t("goToNumbers")} <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </span>
        </Link>
      </Card>
    </div>
  );
};
