"use client";

import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";

import { TextInstructionFields } from "../../../_components/text-instruction-fields";
import type { ChatAgentContentFormData } from "../../../_lib/chat-agent-schema";

interface StepInstructionsProps {
  form: UseFormReturn<ChatAgentContentFormData>;
}

export const StepInstructions = ({ form }: StepInstructionsProps) => {
  const t = useTranslations("textAgents.wizard.instructions");
  const {
    setValue,
    watch,
    formState: { errors },
  } = form;
  const [template, instructions, firstMessage] = watch([
    "template",
    "instructions",
    "firstMessage",
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">{t("title")}</h2>
        <p className="text-muted-foreground mt-1 max-w-lg text-sm">{t("description")}</p>
      </div>
      <TextInstructionFields
        values={{ template, instructions, firstMessage }}
        instructionsError={errors.instructions?.message}
        firstMessageError={errors.firstMessage?.message}
        onChange={(next) => {
          const options = { shouldValidate: true, shouldDirty: true };
          setValue("template", next.template, options);
          setValue("instructions", next.instructions, options);
          setValue("firstMessage", next.firstMessage, options);
        }}
      />
    </div>
  );
};
