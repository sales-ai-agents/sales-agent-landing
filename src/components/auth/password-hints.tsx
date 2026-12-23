import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import {
  PASSWORD_MIN_LENGTH,
  RECOMMENDED_PASSWORD_RULES,
  REQUIRED_PASSWORD_RULE,
  type PasswordRule,
} from "@/lib/password-rules";

interface HintItemProps {
  rule: PasswordRule;
  value: string;
}

const HintItem = ({ rule, value }: HintItemProps) => {
  const t = useTranslations("validation.passwordRules");
  const passed = rule.test(value);
  return (
    <li className="flex items-center gap-3 text-sm">
      <Check
        className={cn("h-4 w-4", passed ? "text-success" : "text-muted-foreground/40")}
        aria-hidden="true"
      />
      <span className={passed ? "text-muted-foreground" : "text-muted-foreground/60"}>
        {t(rule.key, { min: PASSWORD_MIN_LENGTH })}
      </span>
    </li>
  );
};

export const PasswordHints = ({ value }: { value: string }) => {
  const t = useTranslations("auth.passwordHints");
  return (
    <div className="space-y-3">
      <ul className="space-y-1" aria-label={t("requiredLabel")}>
        <HintItem rule={REQUIRED_PASSWORD_RULE} value={value} />
      </ul>
      <div>
        <p className="text-muted-foreground mb-1 text-xs">{t("recommendedTitle")}</p>
        <ul className="space-y-1" aria-label={t("recommendedLabel")}>
          {RECOMMENDED_PASSWORD_RULES.map((rule) => (
            <HintItem key={rule.key} rule={rule} value={value} />
          ))}
        </ul>
      </div>
    </div>
  );
};
