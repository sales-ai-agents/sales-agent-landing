"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { buttonVariants } from "@/components/ui";
import { cn } from "@/lib/utils";
import { useHasAgents } from "@dashboard/hooks";
import { AlertsBell } from "./alerts-bell";
import { BalancePill } from "./balance-pill";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";

export const DashboardHeader = () => {
  const t = useTranslations("shell.header");
  // Hidden until the first agent exists: the Agents page creates it via the quick start.
  const hasAgents = useHasAgents();

  return (
    <header className="flex items-center justify-end gap-2 px-4 py-4 sm:gap-3 md:px-8">
      <div className="mr-auto md:hidden">
        <MobileNav />
      </div>
      <BalancePill />
      <AlertsBell />
      {hasAgents && (
        <Link
          data-tour="newAgent"
          className={cn(buttonVariants(), "max-sm:size-10 max-sm:px-0")}
          href="/dashboard/agents/create"
        >
          <Plus aria-hidden="true" />
          <span className="max-sm:sr-only">{t("newAgent")}</span>
        </Link>
      )}
      <UserMenu />
    </header>
  );
};
