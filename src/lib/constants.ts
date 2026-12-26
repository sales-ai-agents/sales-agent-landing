import {
  Bot,
  CreditCard,
  Grid3x3,
  LayoutDashboard,
  PhoneCall,
  Puzzle,
  Settings,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type DashboardNavKey =
  | "overview"
  | "agents"
  | "contacts"
  | "callLogs"
  | "numbers"
  | "balance"
  | "billing"
  | "integrations"
  | "settings";

export interface NavItem {
  readonly href: string;
  readonly icon: LucideIcon;
  readonly key: DashboardNavKey;
}

export const DASHBOARD_NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, key: "overview" },
  { href: "/dashboard/agents", icon: Bot, key: "agents" },
  { href: "/dashboard/contacts", icon: Users, key: "contacts" },
  { href: "/dashboard/call-logs", icon: PhoneCall, key: "callLogs" },
  { href: "/dashboard/numbers", icon: Grid3x3, key: "numbers" },
  { href: "/dashboard/balance", icon: Wallet, key: "balance" },
  { href: "/dashboard/billing", icon: CreditCard, key: "billing" },
  { href: "/dashboard/integrations", icon: Puzzle, key: "integrations" },
] as const satisfies readonly NavItem[];

export const DASHBOARD_SETTINGS_ITEM: NavItem = {
  href: "/dashboard/settings",
  icon: Settings,
  key: "settings",
};

export const CLAUDE_CONNECTOR_URL = "https://api.calls4u.ai/webhook/mcp";

export const COMPANY_INFO = {
  legalName: "Фізична особа-підприємець Овсієнко Богдан Володимирович",
  shortName: "ФОП Овсієнко Богдан Володимирович",
  taxId: "3888313957",
  taxSystem: "Спрощена система оподаткування, 3 група, 5% (не платник ПДВ)",
  address: "02000, м. Київ, б-р Ярослава Гашека, 24",
  email: "salesagentswork@gmail.com",
  phone: "+380 (73) 390 04 13",
  site: "calls4u.ai",
} as const;

export interface LegalPageLink {
  readonly href: string;
  readonly label: string;
}

export const LEGAL_PAGES = {
  offer: { href: "/offer", label: "Публічна оферта" },
  serviceTerms: { href: "/service-terms", label: "Умови надання послуг" },
  refundPolicy: { href: "/refund-policy", label: "Умови повернення коштів" },
  privacyPolicy: { href: "/privacy-policy", label: "Політика конфіденційності" },
  cookiePolicy: { href: "/cookie-policy", label: "Політика cookie" },
  termsOfUse: { href: "/terms-of-use", label: "Умови використання сайту" },
  contacts: { href: "/contacts", label: "Контакти" },
} as const satisfies Record<string, LegalPageLink>;

export const LEGAL_PAGE_LIST: readonly LegalPageLink[] = Object.values(LEGAL_PAGES);
