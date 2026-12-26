"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";

import type { EditAgentFormData } from "@/lib/schemas";
import { InstructionFields } from "../../../_components/instruction-fields";
import type { TemplateDraftControl } from "../../../_lib/use-template-draft";
import { CallConfigSection } from "../../../_components/call-config/call-config-section";
import { useCallConfigForm } from "../../../_components/call-config/use-call-config-form";

interface SectionInstructionsProps {
  form: UseFormReturn<EditAgentFormData>;
  template: TemplateDraftControl;
}

export const SectionInstructions = ({ form, template }: SectionInstructionsProps) => {
  const t = useTranslations("agentForm.edit.sections.instructions");
  const {
    setValue,
    watch,
    formState: { errors },
  } = form;

  const reportFields = watch("reportFields");
  const callConfig = useCallConfigForm(form);

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-medium">{t("title")}</h2>
      <InstructionFields
        template={template}
        reportFields={reportFields}
        instructionsError={errors.instructions?.message}
        onReportFieldsChange={(next) =>
          setValue("reportFields", next, { shouldValidate: true, shouldDirty: true })
        }
      />
      <CallConfigSection {...callConfig} />
    </section>
  );
};
