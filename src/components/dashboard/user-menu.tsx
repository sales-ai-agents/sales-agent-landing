"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Compass, CreditCard, Clock, LogOut, User, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Avatar,
  AvatarFallback,
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui";
import { getInitials } from "@/lib/utils";
import { useLogout, useMe } from "@/lib/hooks";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";
import { useHasAgents } from "@dashboard/hooks";

type MenuLinkKey = "profile" | "billing" | "balance";

interface MenuLink {
  href: string;
  icon: LucideIcon;
  key: MenuLinkKey;
}

const MENU_LINKS: readonly MenuLink[] = [
  { href: "/dashboard/settings", icon: User, key: "profile" },
  { href: "/dashboard/billing", icon: CreditCard, key: "billing" },
  { href: "/dashboard/balance", icon: Clock, key: "balance" },
];

export const UserMenu = () => {
  const t = useTranslations("shell.userMenu");
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { data: account } = useMe();
  const logout = useLogout();
  const startTour = useOnboardingStore((state) => state.start);
  const hasAgents = useHasAgents();
  const displayName = account?.name ?? t("fallbackName");

  const goTo = (href: string): void => {
    setIsOpen(false);
    router.push(href);
  };

  const showTour = (): void => {
    setIsOpen(false);
    startTour();
  };

  const handleLogout = (): void => {
    logout.mutate(undefined, { onSettled: () => router.push("/sign-in") });
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger aria-label={t("trigger")} className="cursor-pointer rounded-full">
        <Avatar>
          <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
            {getInitials(displayName)}
          </AvatarFallback>
        </Avatar>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-72 gap-1 rounded-3xl p-3">
        <div className="flex flex-col px-3 py-2">
          <b className="truncate">{displayName}</b>
          <span className="text-muted-foreground truncate text-sm">{account?.email ?? ""}</span>
        </div>
        {MENU_LINKS.map((link) => (
          <Button
            key={link.href}
            type="button"
            variant="ghost"
            className="justify-start"
            onClick={() => goTo(link.href)}
          >
            <link.icon aria-hidden="true" />
            {t(`links.${link.key}`)}
          </Button>
        ))}
        {hasAgents && (
          <Button type="button" variant="ghost" className="justify-start" onClick={showTour}>
            <Compass aria-hidden="true" />
            {t("tour")}
          </Button>
        )}
        <Button
          type="button"
          variant="destructive"
          className="justify-start"
          onClick={handleLogout}
          disabled={logout.isPending}
        >
          <LogOut aria-hidden="true" />
          {t("logout")}
        </Button>
      </PopoverContent>
    </Popover>
  );
};
