"use client";

import { CalendarDays, Package, TrendingUp, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

const TEMPLATE_ICONS: Record<string, LucideIcon> = {
  calendar: CalendarDays,
  package: Package,
  "trending-up": TrendingUp,
};

interface TemplateOption {
  id: string;
  title: string;
  subtitle: string;
  icon?: string;
}

interface TemplatePickerProps<TTemplate extends TemplateOption> {
  templates: TTemplate[];
  selectedId: string | null;
  onSelect: (template: TTemplate) => void;
  getIcon?: (template: TTemplate) => LucideIcon;
  disabled?: boolean;
  className?: string;
}

export const TemplatePicker = <TTemplate extends TemplateOption>({
  templates,
  selectedId,
  onSelect,
  getIcon,
  disabled = false,
  className,
}: TemplatePickerProps<TTemplate>) => {
  const t = useTranslations("agents.templatePicker");

  return (
    <div
      className={cn("grid grid-cols-1 gap-3 sm:grid-cols-3", className)}
      role="group"
      aria-label={t("label")}
    >
      {templates.map((template) => {
        const Icon = getIcon?.(template) ?? TEMPLATE_ICONS[template.icon ?? ""] ?? CalendarDays;
        const isSelected = template.id === selectedId;
        return (
          <button
            key={template.id}
            type="button"
            aria-pressed={isSelected}
            disabled={disabled}
            onClick={() => onSelect(template)}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 sm:flex-col sm:items-start sm:gap-2 sm:p-4",
              isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
            )}
          >
            <span className="bg-primary/10 flex size-9 shrink-0 items-center justify-center rounded-lg">
              <Icon className="text-primary h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5 sm:gap-2">
              <span className="text-sm font-semibold">{template.title}</span>
              <span className="text-muted-foreground text-xs">{template.subtitle}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
};
