"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { Info } from "lucide-react";
import { useTranslations } from "next-intl";

import { Label, Toggle, ToggleGroup } from "@/components/ui";
import {
  ALL_WEEKDAYS,
  CALLS_PER_DAY_OPTIONS,
  type CreateAgentFormData,
  WEEKDAYS,
  type Weekday,
} from "@/lib/schemas";
import { TimeField } from "../../_components/time-field";

interface StepScheduleProps {
  form: UseFormReturn<CreateAgentFormData>;
}

export const StepSchedule = ({ form }: StepScheduleProps) => {
  const t = useTranslations("agentForm");
  const tWeekdays = useTranslations("common.weekdays.short");
  const { control } = form;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">{t("schedule.title")}</h2>
        <p className="text-muted-foreground mt-1 max-w-xs text-sm">
          {t("steps.schedule.description")}
        </p>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm leading-none font-medium">{t("schedule.callingHours")}</legend>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="schedule-start" className="text-muted-foreground text-xs">
              {t("schedule.start")}
            </Label>
            <Controller
              control={control}
              name="scheduleStart"
              render={({ field }) => (
                <TimeField
                  id="schedule-start"
                  label={t("schedule.start")}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="schedule-end" className="text-muted-foreground text-xs">
              {t("schedule.end")}
            </Label>
            <Controller
              control={control}
              name="scheduleEnd"
              render={({ field }) => (
                <TimeField
                  id="schedule-end"
                  label={t("schedule.end")}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </div>
      </fieldset>

      <Controller
        control={control}
        name="workingDays"
        render={({ field }) => {
          const isAlwaysOn = field.value.length === ALL_WEEKDAYS.length;

          return (
            <fieldset className="space-y-2">
              <legend className="text-sm leading-none font-medium">
                {t("schedule.workingDays")}
              </legend>
              <div className="flex flex-wrap items-center gap-2">
                <ToggleGroup
                  multiple
                  aria-label={t("schedule.workingDays")}
                  value={field.value}
                  onValueChange={(value) => field.onChange(value as Weekday[])}
                >
                  {WEEKDAYS.map((day) => (
                    <Toggle key={day} value={day} aria-label={tWeekdays(day)}>
                      {tWeekdays(day)}
                    </Toggle>
                  ))}
                </ToggleGroup>
                <Toggle
                  aria-label={t("schedule.alwaysOn")}
                  pressed={isAlwaysOn}
                  onPressedChange={(pressed) => field.onChange(pressed ? [...ALL_WEEKDAYS] : [])}
                >
                  24/7
                </Toggle>
              </div>
            </fieldset>
          );
        }}
      />

      <Controller
        control={control}
        name="callsPerDay"
        render={({ field }) => (
          <fieldset className="space-y-2">
            <legend className="text-sm leading-none font-medium">
              {t("schedule.callsPerDay")}
            </legend>
            <ToggleGroup
              aria-label={t("schedule.callsPerDay")}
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
            <div className="bg-primary/5 text-muted-foreground mt-5 flex items-center gap-2 rounded-lg p-3 text-xs">
              <Info className="text-primary h-4 w-4 shrink-0" />
              <span>{t("steps.schedule.callsPerDayHint")}</span>
            </div>
          </fieldset>
        )}
      />
    </div>
  );
};
