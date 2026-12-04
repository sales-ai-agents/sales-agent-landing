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
  title: string;
  description: string;
  icon: LucideIcon;
}

const METHOD_OPTIONS: MethodOption[] = [
  {
    value: "business",
    title: "Telegram Business",
    description: "Агент відповідає від вашого імені в особистому акаунті",
    icon: Send,
  },
  {
    value: "bot",
    title: "Свій бот",
    description: "Безкоштовно: окремий бот із @BotFather",
    icon: Bot,
  },
];

export const ConnectMethodPicker = ({
  value,
  isBusinessAvailable,
  onChange,
}: ConnectMethodPickerProps) => (
  <div
    className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    role="group"
    aria-label="Спосіб підключення"
  >
    {METHOD_OPTIONS.filter((option) => option.value !== "business" || isBusinessAvailable).map(
      ({ value: method, title, description, icon: Icon }) => (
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
            <span className="text-sm font-semibold">{title}</span>
            <span className="text-muted-foreground text-xs">{description}</span>
          </span>
        </button>
      )
    )}
  </div>
);
