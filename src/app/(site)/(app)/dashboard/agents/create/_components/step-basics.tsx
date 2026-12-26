"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";

import { Input, Label } from "@/components/ui";
import type { CreateAgentFormData } from "@/lib/schemas";
import type { Voice } from "@dashboard/types";
import { VoicePicker } from "../../_components/voice-picker";

interface StepBasicsProps {
  form: UseFormReturn<CreateAgentFormData>;
  voices: Voice[];
}

export const StepBasics = ({ form, voices }: StepBasicsProps) => {
  const t = useTranslations("agentForm");
  const {
    control,
    register,
    formState: { errors },
  } = form;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">{t("steps.basics.title")}</h2>
        <p className="text-muted-foreground mt-1 max-w-sm text-sm">
          {t("steps.basics.description")}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="agent-name">{t("basics.nameLabel")}</Label>
        <Input
          id="agent-name"
          placeholder={t("steps.basics.namePlaceholder")}
          {...register("name")}
        />
        {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-base font-semibold">{t("basics.chooseVoice")}</h3>
          <p className="text-muted-foreground mt-1 text-sm">{t("steps.basics.voiceDescription")}</p>
        </div>

        <Controller
          control={control}
          name="voice"
          render={({ field }) => (
            <VoicePicker
              label={t("basics.chooseVoice")}
              voices={voices}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        {errors.voice && <p className="text-destructive text-sm">{errors.voice.message}</p>}
      </div>
    </div>
  );
};
