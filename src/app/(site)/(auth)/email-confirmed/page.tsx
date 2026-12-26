"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useTranslations } from "next-intl";

import { ArrowRight, Check } from "lucide-react";
import { buttonVariants } from "@/components/ui";
import { DASHBOARD_HOME_ROUTE } from "@/lib/routes";

const REDIRECT_DELAY_MS = 3000;

export default function EmailConfirmedPage() {
  const router = useRouter();
  const t = useTranslations("auth.emailConfirmed");

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace(DASHBOARD_HOME_ROUTE);
    }, REDIRECT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span className="bg-success/10 text-success grid size-16 place-items-center rounded-full">
        <Check className="size-8" aria-hidden="true" />
      </span>
      <h1 className="font-heading text-3xl">{t("title")}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <Link
        className={buttonVariants({ size: "lg", className: "w-full" })}
        href={DASHBOARD_HOME_ROUTE}
      >
        {t("goToDashboard")}
        <ArrowRight aria-hidden="true" />
      </Link>
    </div>
  );
}
