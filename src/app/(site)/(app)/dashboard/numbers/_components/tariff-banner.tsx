"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription, AlertTitle, buttonVariants } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import { cn } from "@/lib/utils";

interface TariffBannerProps {
  limit: number;
  used: number;
  canAdd: boolean;
  poolLimit?: number;
  poolUsed?: number;
  canClaim?: boolean;
  nextIsExtra?: boolean;
  extraPriceUsd?: number | null;
}

export const TariffBanner = ({
  limit,
  used,
  canAdd,
  poolLimit,
  poolUsed,
  canClaim,
  nextIsExtra,
  extraPriceUsd,
}: TariffBannerProps) => {
  const t = useTranslations("numbers.tariff");
  const tUnits = useTranslations("common.units");
  const format = useFormatters();
  const isUnlimited = limit === 0;

  const formatCount = (count: number): string => tUnits("numbersCount", { count });

  const title = isUnlimited ? t("unlimited") : t("included", { numbers: formatCount(limit) });

  const subtitle = isUnlimited
    ? t("connectedCount", { numbers: formatCount(used) })
    : canAdd
      ? t("connectedCanAdd", { used, limit, numbers: formatCount(limit - used) })
      : t("connectedOf", { used, limit });

  const showPool = typeof poolLimit === "number" && poolLimit > 0;
  const poolSubtitle = showPool
    ? canClaim
      ? t("pool", { used: poolUsed ?? 0, limit: poolLimit })
      : t("poolReached", { limit: poolLimit })
    : null;

  const extraNote = nextIsExtra
    ? extraPriceUsd
      ? t("extraPrice", { price: format.usd(extraPriceUsd) })
      : t("extraPriceSeparate")
    : null;

  return (
    <Alert variant="info" className="flex items-center gap-3">
      <Info aria-hidden="true" />
      <div className="flex flex-1 flex-col gap-0.5">
        <AlertTitle className="line-clamp-none">{title}</AlertTitle>
        <AlertDescription>
          <p>{subtitle}</p>
          {poolSubtitle && <p>{poolSubtitle}</p>}
          {extraNote && <p className="text-foreground font-medium">{extraNote}</p>}
        </AlertDescription>
      </div>
      <Link
        className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
        href="/dashboard/balance"
      >
        {t("balance")}
      </Link>
    </Alert>
  );
};
