import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import {
  ChartColumn,
  Clock,
  Globe,
  Phone,
  PhoneForwarded,
  PhoneIncoming,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { AuthLogo } from "./auth-logo";

type BenefitKey =
  "calls" | "sales" | "timeSaving" | "security" | "website" | "testCall" | "ownNumber";

interface Benefit {
  key: BenefitKey;
  icon: LucideIcon;
}

const BENEFITS: readonly Benefit[] = [
  { key: "calls", icon: Phone },
  { key: "sales", icon: ChartColumn },
  { key: "timeSaving", icon: Clock },
  { key: "security", icon: ShieldCheck },
];

const SIGN_UP_BENEFITS: readonly Benefit[] = [
  { key: "website", icon: Globe },
  { key: "testCall", icon: PhoneIncoming },
  { key: "ownNumber", icon: PhoneForwarded },
];

export type AuthPanelVariant = "signIn" | "signUp" | "forgotPassword" | "emailConfirm" | "verified";

const renderEmphasis = (chunks: ReactNode) => <em>{chunks}</em>;
const renderLineBreak = () => <br />;

interface AuthMarketingPanelProps {
  variant?: AuthPanelVariant;
}

export function AuthMarketingPanel({ variant = "signIn" }: AuthMarketingPanelProps) {
  const t = useTranslations("auth.marketingPanel");
  const benefits = variant === "signUp" ? SIGN_UP_BENEFITS : BENEFITS;

  return (
    <aside className="from-card via-primary/5 to-primary/20 hidden flex-col gap-6 bg-linear-to-br p-10 lg:flex">
      <AuthLogo />
      <h2 className="font-heading [&_em]:text-primary text-4xl [&_em]:not-italic">
        {t.rich(`variants.${variant}.heading`, { em: renderEmphasis, br: renderLineBreak })}
      </h2>
      <p className="text-muted-foreground">{t(`variants.${variant}.text`)}</p>
      <ul className="flex flex-col gap-4">
        {benefits.map(({ key, icon: Icon }) => (
          <li key={key} className="flex items-start gap-3">
            <span className="bg-card text-primary grid size-10 shrink-0 place-items-center rounded-full shadow-xs">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <b className="text-sm">{t(`benefits.${key}.title`)}</b>
              <small className="text-muted-foreground">{t(`benefits.${key}.description`)}</small>
            </span>
          </li>
        ))}
      </ul>
      <span className="text-muted-foreground mt-auto inline-flex items-center gap-2 text-sm">
        <ShieldCheck className="size-4" aria-hidden="true" />
        {t("secureNote")}
      </span>
    </aside>
  );
}
