"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import type { NavItem } from "@/lib/constants";
import { DASHBOARD_ROUTE } from "@/lib/routes";
import { cn } from "@/lib/utils";

const isNavActive = (pathname: string, href: string): boolean => {
  if (href === DASHBOARD_ROUTE) return pathname === DASHBOARD_ROUTE;
  return pathname === href || pathname.startsWith(`${href}/`);
};

interface NavLinkProps {
  item: NavItem;
  pathname: string;
  onNavigate?: () => void;
}

export const NavLink = ({ item, pathname, onNavigate }: NavLinkProps) => {
  const t = useTranslations("shell.nav");
  const isActive = isNavActive(pathname, item.href);

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      data-tour={item.key}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <item.icon className="size-5 shrink-0" aria-hidden="true" />
      {t(item.key)}
    </Link>
  );
};
