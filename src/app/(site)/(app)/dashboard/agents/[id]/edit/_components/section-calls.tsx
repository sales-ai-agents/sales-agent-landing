"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";

import { Label, RadioGroup, RadioGroupItem } from "@/components/ui";
import { cn } from "@/lib/utils";
import { CALL_DIRECTIONS, type EditAgentFormData, type CallDirection } from "@/lib/schemas";
import { DIRECTION_ICONS } from "../../../_components/direction-icons";
import { ContactPicker } from "../../../_components/contact-picker";

interface SectionCallsProps {
  form: UseFormReturn<EditAgentFormData>;
}

export const SectionCalls = ({ form }: SectionCallsProps) => {
  const t = useTranslations("agentForm");
  const tDirection = useTranslations("common.callDirection");
  const {
    control,
    watch,
    formState: { errors },
  } = form;

  const isOutbound = watch("callDirection") === "outbound";

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-medium">{t("edit.sections.calls.title")}</h2>
        <p className="mt-3 text-sm">{t("calls.direction")}</p>
      </div>

      <Controller
        control={control}
        name="callDirection"
        render={({ field }) => (
          <RadioGroup
            aria-label={t("calls.direction")}
            value={field.value}
            onValueChange={(value) => field.onChange(value as CallDirection)}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            {CALL_DIRECTIONS.map((direction) => {
              const isSelected = field.value === direction;
              const Icon = DIRECTION_ICONS[direction];

              return (
                <Label
                  key={direction}
                  htmlFor={`direction-${direction}`}
                  className={cn(
                    "flex cursor-pointer flex-col items-start gap-3 rounded-xl border p-5 transition-colors",
                    isSelected
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <Icon className="h-6 w-6" />
                    <RadioGroupItem
                      id={`direction-${direction}`}
                      value={direction}
                      className="h-5 w-5"
                    />
                  </div>
                  <p className="text-base font-medium">{tDirection(`${direction}.title`)}</p>
                  <p className="text-muted-foreground text-xs">
                    {tDirection(`${direction}.description`)}
                  </p>
                </Label>
              );
            })}
          </RadioGroup>
        )}
      />

      {isOutbound && (
        <div className="space-y-2">
          <Label>{t("calls.contactList")}</Label>
          <Controller
            control={control}
            name="contactIds"
            render={({ field }) => (
              <ContactPicker selectedIds={field.value} onChange={field.onChange} />
            )}
          />
          {errors.contactIds && (
            <p className="text-destructive text-sm">{errors.contactIds.message}</p>
          )}
        </div>
      )}
    </section>
  );
};
