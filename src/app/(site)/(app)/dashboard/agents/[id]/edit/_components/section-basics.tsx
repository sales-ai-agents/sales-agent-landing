"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";

import {
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import type { EditAgentFormData } from "@/lib/schemas";
import type { Voice } from "@dashboard/types";
import { VoiceSampleButton } from "../../../_components/voice-sample-button";

interface SectionBasicsProps {
  form: UseFormReturn<EditAgentFormData>;
  voices: Voice[];
}

export const SectionBasics = ({ form, voices }: SectionBasicsProps) => {
  const t = useTranslations("agentForm");
  const voicePlaceholder = t("basics.chooseVoice");
  const {
    control,
    register,
    formState: { errors },
  } = form;

  const renderVoiceLabel = (selected: string | null) => {
    const voice = voices.find((item) => item.key === selected);
    if (!voice) return voicePlaceholder;

    return (
      <span>
        {voice.name}
        <span className="text-muted-foreground"> — {voice.label}</span>
      </span>
    );
  };

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-medium">{t("edit.sections.basics.title")}</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="agent-name">{t("basics.nameLabel")}</Label>
          <Input id="agent-name" className="h-11" {...register("name")} />
          {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="agent-voice">{t("edit.sections.basics.voiceLabel")}</Label>
          <Controller
            control={control}
            name="voice"
            render={({ field }) => {
              const selected = voices.find((voice) => voice.key === field.value);

              return (
                <div className="flex items-center gap-2">
                  {selected && <VoiceSampleButton key={selected.key} voice={selected} />}
                  <Select
                    value={field.value || null}
                    onValueChange={(value) => field.onChange(value ?? "")}
                  >
                    <SelectTrigger id="agent-voice" className="w-full">
                      <SelectValue placeholder={voicePlaceholder}>{renderVoiceLabel}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {voices.map((voice) => (
                        <SelectItem key={voice.key} value={voice.key}>
                          {voice.name}
                          <span className="text-muted-foreground"> — {voice.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              );
            }}
          />
          {errors.voice && <p className="text-destructive text-sm">{errors.voice.message}</p>}
        </div>
      </div>
    </section>
  );
};
