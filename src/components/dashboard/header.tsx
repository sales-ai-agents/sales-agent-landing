"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui";
import { AlertsBell } from "./alerts-bell";
import { BalancePill } from "./balance-pill";
import { UserMenu } from "./user-menu";

export const DashboardHeader = () => {
  const t = useTranslations("shell.header");

  return (
    <header className="flex flex-wrap items-center justify-end gap-3 px-4 py-4 md:px-8">
      <BalancePill />
      <AlertsBell />
      <Link
        id="onboarding-create-agent-btn"
        className={buttonVariants({ size: "default" })}
        href="/dashboard/agents/create"
      >
        <Plus aria-hidden="true" />
        <span>{t("newAgent")}</span>
      </Link>
      <UserMenu />
    </header>
  );
};
