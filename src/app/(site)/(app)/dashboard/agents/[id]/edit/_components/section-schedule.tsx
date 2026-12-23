"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";

import { Toggle, ToggleGroup } from "@/components/ui";
import {
  CALLS_PER_DAY_OPTIONS,
  WEEKDAYS,
  type EditAgentFormData,
  type Weekday,
} from "@/lib/schemas";
import { TimeField } from "../../../_components/time-field";

interface SectionScheduleProps {
  form: UseFormReturn<EditAgentFormData>;
}

export const SectionSchedule = ({ form }: SectionScheduleProps) => {
  const t = useTranslations("agentForm.schedule");
  const tWeekdays = useTranslations("common.weekdays.short");
  const { control } = form;

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-medium">{t("title")}</h2>

      <div className="flex flex-wrap gap-6">
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm">{t("callingHours")}</legend>
          <div className="flex items-center gap-2">
            <Controller
              control={control}
              name="scheduleStart"
              render={({ field }) => (
                <TimeField
                  id="schedule-start"
                  label={t("start")}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <span className="text-muted-foreground">-</span>
            <Controller
              control={control}
              name="scheduleEnd"
              render={({ field }) => (
                <TimeField
                  id="schedule-end"
                  label={t("end")}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </fieldset>

        <Controller
          control={control}
          name="callsPerDay"
          render={({ field }) => (
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm">{t("callsPerDay")}</legend>
              <ToggleGroup
                aria-label={t("callsPerDay")}
                value={[String(field.value)]}
                onValueChange={(value) => {
                  const next = value.at(-1);
                  if (next) field.onChange(Number(next));
                }}
              >
                {CALLS_PER_DAY_OPTIONS.map((option) => (
                  <Toggle key={option} value={String(option)} variant="soft">
                    {option}
                  </Toggle>
                ))}
              </ToggleGroup>
            </fieldset>
          )}
        />

        <Controller
          control={control}
          name="workingDays"
          render={({ field }) => (
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm">{t("workingDays")}</legend>
              <ToggleGroup
                multiple
                aria-label={t("workingDays")}
                value={field.value}
                onValueChange={(value) => field.onChange(value as Weekday[])}
              >
                {WEEKDAYS.map((day) => (
                  <Toggle key={day} value={day} aria-label={tWeekdays(day)}>
                    {tWeekdays(day)}
                  </Toggle>
                ))}
              </ToggleGroup>
            </fieldset>
          )}
        />
      </div>
    </section>
  );
};
