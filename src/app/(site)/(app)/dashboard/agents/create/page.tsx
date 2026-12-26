"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { PageHead } from "@/components/dashboard";
import {
  buildCreateAgentSchema,
  type CreateAgentFormData,
  toAgentApiPayload,
  DEFAULT_SCHEDULE_START,
  DEFAULT_SCHEDULE_END,
  DEFAULT_NUMBER_ID,
} from "@/lib/schemas";
import { useCreateAgent, useTestCall, useVoices, useNumbers } from "@dashboard/hooks";
import { toApiCallFields } from "@/lib/call-config/schema";
import { useApiErrorToast, useApiFormError } from "@/lib/hooks";
import { useRequiredFieldsCheck, useTemplateDraft } from "../_lib/use-template-draft";
import { StepIndicator } from "./_components/step-indicator";
import { StepBasics } from "./_components/step-basics";
import { StepCallType } from "./_components/step-call-type";
import { StepSchedule } from "./_components/step-schedule";
import { StepNumber } from "./_components/step-number";
import { StepInstructions } from "./_components/step-instructions";
import {
  buildStepSchemas,
  getStepFields,
  getWizardSteps,
  isStepValid,
  type WizardStep,
} from "./_components/wizard";
import { normalizeUaPhone } from "@/lib/ua-phone";

const DEFAULT_VALUES: CreateAgentFormData = {
  name: "",
  voice: "",
  callDirection: "inbound",
  contactIds: [],
  scheduleStart: DEFAULT_SCHEDULE_START,
  scheduleEnd: DEFAULT_SCHEDULE_END,
  workingDays: ["mon", "tue", "wed", "thu", "fri"],
  callsPerDay: 20,
  numberId: DEFAULT_NUMBER_ID,
  instructions: "",
  reportFields: "",
  callType: null,
  callFields: [],
  testPhone: "",
};

const CreateAgentPage = () => {
  const router = useRouter();
  const t = useTranslations("agentForm");
  const tAgents = useTranslations("agents");
  const tCommon = useTranslations("common");
  const tValidation = useTranslations("validation");
  const showApiError = useApiErrorToast();

  const schema = useMemo(() => buildCreateAgentSchema(tValidation), [tValidation]);
  const stepSchemas = useMemo(() => buildStepSchemas(schema), [schema]);

  const { data: voices = [] } = useVoices();
  const { data: numbers = [] } = useNumbers();

  const createAgent = useCreateAgent("wizard");
  const testCall = useTestCall("wizard");

  const [step, setStep] = useState(0);

  const form = useForm<CreateAgentFormData>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
    mode: "onChange",
  });

  const { control, trigger, getValues, setValue, setError } = form;
  const applyFormError = useApiFormError(form.setError);

  const values = useWatch({ control });
  const callDirection = values.callDirection ?? DEFAULT_VALUES.callDirection;
  const setInstructions = useCallback(
    (instructions: string) =>
      setValue("instructions", instructions, { shouldValidate: true, shouldDirty: true }),
    [setValue]
  );
  const template = useTemplateDraft(values.instructions ?? "", setInstructions);
  const { cleanText } = template;
  const checkRequiredFields = useRequiredFieldsCheck(template.missing, setError);

  const steps = useMemo(() => getWizardSteps(callDirection), [callDirection]);
  const totalSteps = steps.length;
  const currentStep = Math.min(step, totalSteps - 1);
  const currentStepKey: WizardStep = steps[currentStep];
  const isLastStep = currentStep === totalSteps - 1;
  const stepValid = isStepValid(stepSchemas, currentStepKey, values);

  const createAgentFromForm = useCallback(() => {
    if (!checkRequiredFields()) return;
    createAgent.mutate(toAgentApiPayload({ ...getValues(), instructions: cleanText }), {
      onSuccess: () => {
        toast.success(t("create.created"));
        router.push("/dashboard/agents");
      },
      onError: (error) => applyFormError(error, "agent"),
    });
  }, [getValues, cleanText, checkRequiredFields, createAgent, applyFormError, router, t]);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const valid = await trigger(getStepFields(currentStepKey));
      if (!valid) return;

      if (isLastStep) {
        createAgentFromForm();
        return;
      }

      setStep(currentStep + 1);
    },
    [trigger, currentStepKey, currentStep, isLastStep, createAgentFromForm]
  );

  const handleBack = useCallback(() => {
    if (currentStep > 0) setStep(currentStep - 1);
    else router.back();
  }, [currentStep, router]);

  const handleTestCall = useCallback(() => {
    const data = getValues();
    if (!data.testPhone || !checkRequiredFields()) return;

    testCall.mutate(
      {
        phone: normalizeUaPhone(data.testPhone),
        name: data.name,
        voice: data.voice,
        instructions: cleanText,
        ...(data.reportFields && { report_fields: data.reportFields }),
        ...(data.callType && { call_type: data.callType }),
        call_fields: toApiCallFields(data.callFields),
      },
      {
        onSuccess: () => toast.success(tAgents("testCall.started")),
        onError: (error) => showApiError(error, "agent"),
      }
    );
  }, [getValues, cleanText, checkRequiredFields, testCall, tAgents, showApiError]);

  const renderStep = () => {
    switch (currentStepKey) {
      case "basics":
        return <StepBasics form={form} voices={voices} />;
      case "callType":
        return <StepCallType form={form} />;
      case "schedule":
        return <StepSchedule form={form} />;
      case "number":
        return <StepNumber form={form} numbers={numbers} />;
      case "instructions":
        return (
          <StepInstructions
            form={form}
            template={template}
            isTesting={testCall.isPending}
            onTestCall={handleTestCall}
          />
        );
      default:
        return null;
    }
  };

  const submitLabel = isLastStep ? t("create.submit") : tCommon("actions.next");

  return (
    <div className="flex flex-col gap-6">
      <PageHead
        word={t("word")}
        title={t("create.title")}
        description={t("create.stepProgress", { current: currentStep + 1, total: totalSteps })}
        actions={<StepIndicator currentStep={currentStep} totalSteps={totalSteps} />}
      />
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mx-auto flex w-full max-w-3xl flex-col gap-4"
      >
        <Card className="p-6">{renderStep()}</Card>
        <div className="flex items-center justify-between gap-3">
          <Button type="button" variant="ghost" onClick={handleBack}>
            <ArrowLeft aria-hidden="true" />
            {tCommon("actions.back")}
          </Button>
          <Button type="submit" disabled={createAgent.isPending || !stepValid}>
            {createAgent.isPending ? tCommon("status.creating") : submitLabel}
            {!isLastStep && <ArrowRight aria-hidden="true" />}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateAgentPage;
