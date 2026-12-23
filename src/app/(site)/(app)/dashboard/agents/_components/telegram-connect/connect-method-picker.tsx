import { useTranslations } from "next-intl";
import { Bot, Send, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type ConnectMethod = "business" | "bot";

interface ConnectMethodPickerProps {
  value: ConnectMethod;
  isBusinessAvailable: boolean;
  onChange: (method: ConnectMethod) => void;
}

interface MethodOption {
  value: ConnectMethod;
  icon: LucideIcon;
}

const METHOD_OPTIONS: MethodOption[] = [
  { value: "business", icon: Send },
  { value: "bot", icon: Bot },
];

export const ConnectMethodPicker = ({
  value,
  isBusinessAvailable,
  onChange,
}: ConnectMethodPickerProps) => {
  const t = useTranslations("telegram.methodPicker");

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label={t("label")}>
      {METHOD_OPTIONS.filter((option) => option.value !== "business" || isBusinessAvailable).map(
        ({ value: method, icon: Icon }) => (
          <button
            key={method}
            type="button"
            aria-pressed={value === method}
            onClick={() => onChange(method)}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-colors",
              value === method
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/40"
            )}
          >
            <span className="bg-primary/10 flex size-9 shrink-0 items-center justify-center rounded-lg">
              <Icon className="text-primary size-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col gap-1">
              <span className="text-sm font-semibold">{t(`${method}.title`)}</span>
              <span className="text-muted-foreground text-xs">{t(`${method}.description`)}</span>
            </span>
          </button>
        )
      )}
    </div>
  );
};
