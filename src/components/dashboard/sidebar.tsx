"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { DASHBOARD_NAV_ITEMS, DASHBOARD_SETTINGS_ITEM } from "@/lib/constants";
import { DASHBOARD_ROUTE } from "@/lib/routes";
import { NavLink } from "./nav-link";
import { PlanMini } from "./plan-mini";

export const Sidebar = () => {
  const t = useTranslations("shell.sidebar");
  const pathname = usePathname();

  return (
    <aside className="bg-card sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 p-5 md:flex">
      <Link
        href={DASHBOARD_ROUTE}
        className="flex h-10 items-center gap-3 px-2"
        aria-label="Calls4U"
      >
        <Image src="/image/Logo.svg" alt="Calls4U" width={30} height={30} />
        <Image src="/image/calls4u.svg" alt="calls4u" width={80} height={19} />
      </Link>
      <nav className="flex flex-col gap-1" aria-label={t("sectionsLabel")}>
        {DASHBOARD_NAV_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} />
        ))}
      </nav>
      <nav className="mt-auto flex flex-col gap-1" aria-label={t("accountLabel")}>
        <NavLink item={DASHBOARD_SETTINGS_ITEM} pathname={pathname} />
      </nav>
      <PlanMini />
    </aside>
  );
};
