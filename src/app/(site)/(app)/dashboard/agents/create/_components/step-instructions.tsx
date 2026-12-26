"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Phone } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui";
import type { CreateAgentFormData } from "@/lib/schemas";
import { PhoneField } from "@/app/(site)/(app)/dashboard/agents/_components/connect-number/phone-field";
import { InstructionFields } from "../../_components/instruction-fields";
import type { TemplateDraftControl } from "../../_lib/use-template-draft";
import { CallConfigSection } from "../../_components/call-config/call-config-section";
import { useCallConfigForm } from "../../_components/call-config/use-call-config-form";

const UPDATE_OPTIONS = { shouldValidate: true, shouldDirty: true } as const;

interface StepInstructionsProps {
  form: UseFormReturn<CreateAgentFormData>;
  template: TemplateDraftControl;
  isTesting: boolean;
  onTestCall: () => void;
}

export const StepInstructions = ({
  form,
  template,
  isTesting,
  onTestCall,
}: StepInstructionsProps) => {
  const t = useTranslations("agentForm.steps.instructions");
  const tFields = useTranslations("common.fields");
  const {
    setValue,
    watch,
    formState: { errors },
    control,
  } = form;

  const reportFields = watch("reportFields");
  const testPhone = watch("testPhone");

  const callConfig = useCallConfigForm(form);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">{t("title")}</h2>
        <p className="text-muted-foreground mt-1 max-w-sm text-sm">{t("description")}</p>
      </div>

      <InstructionFields
        template={template}
        reportFields={reportFields}
        instructionsError={errors.instructions?.message}
        onReportFieldsChange={(next) => setValue("reportFields", next, UPDATE_OPTIONS)}
        onTemplateApply={(next) => {
          setValue("instructions", next.instructions, UPDATE_OPTIONS);
          setValue("reportFields", next.reportFields, UPDATE_OPTIONS);
          setValue("callType", next.callType, UPDATE_OPTIONS);
        }}
      />

      <CallConfigSection {...callConfig} />

      <div className="border-border space-y-3 rounded-lg border p-4">
        <div className="flex items-start gap-3">
          <div className="bg-primary/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
            <Phone className="text-primary h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">{t("testCall.title")}</p>
            <p className="text-muted-foreground max-w-xs text-xs">
              {t.rich("testCall.description", { br: () => <br /> })}
            </p>
          </div>
        </div>
        <div className="flex items-end gap-2">
          <Controller
            control={control}
            name="testPhone"
            render={({ field }) => (
              <PhoneField
                classname="w-full"
                id="sip-verify-phone"
                label={tFields("phoneNumber")}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <Button type="button" onClick={onTestCall} disabled={isTesting || !testPhone}>
            {isTesting ? t("testCall.calling") : t("testCall.submit")}
          </Button>
        </div>
      </div>
    </div>
  );
};
