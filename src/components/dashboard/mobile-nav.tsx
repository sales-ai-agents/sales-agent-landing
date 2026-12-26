"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button, Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui";
import { DASHBOARD_NAV_ITEMS, DASHBOARD_SETTINGS_ITEM } from "@/lib/constants";
import { NavLink } from "./nav-link";
import { PlanMini } from "./plan-mini";

const MOBILE_NAV_ITEMS = [...DASHBOARD_NAV_ITEMS, DASHBOARD_SETTINGS_ITEM];

export const MobileNav = () => {
  const t = useTranslations("shell.sidebar");
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const close = (): void => setIsOpen(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger render={<Button variant="outline" size="icon" aria-label={t("openMenu")} />}>
        <Menu aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="left" className="overflow-y-auto p-5" closeLabel={t("closeMenu")}>
        <SheetTitle className="flex h-10 items-center gap-3 px-2">
          <Image src="/image/Logo.svg" alt="" width={30} height={30} />
          <Image src="/image/calls4u.svg" alt="Calls4U" width={80} height={19} />
        </SheetTitle>
        <nav className="flex flex-col gap-1" aria-label={t("sectionsLabel")}>
          {MOBILE_NAV_ITEMS.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} onNavigate={close} />
          ))}
        </nav>
        <div className="mt-auto">
          <PlanMini onNavigate={close} />
        </div>
      </SheetContent>
    </Sheet>
  );
};
