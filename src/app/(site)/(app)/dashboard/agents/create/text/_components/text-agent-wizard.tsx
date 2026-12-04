"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { Button, Card } from "@/components/ui";
import { PageHead } from "@/components/dashboard";
import {
  chatAgentContentSchema,
  type ChatAgentContentFormData,
} from "../../../_lib/chat-agent-schema";
import { useUnfilledPlaceholders } from "../../../_lib/use-unfilled-placeholders";
import { StepIndicator } from "../../_components/step-indicator";
import { useChatAgentDraft } from "../_lib/use-chat-agent-draft";
import { useSubmitChatAgent } from "../_lib/use-submit-chat-agent";
import { useTelegramConnection } from "../_lib/use-telegram-connection";
import { getStepFields, isStepValid, TEXT_WIZARD_STEPS } from "../_lib/wizard";
import { StepConnect } from "./step-connect";
import { StepInstructions } from "./step-instructions";
import { StepReview } from "./step-review";

const DEFAULT_VALUES: ChatAgentContentFormData = {
  name: "",
  template: "",
  instructions: "",
  firstMessage: "",
};

const TOTAL_STEPS = TEXT_WIZARD_STEPS.length;

export const TextAgentWizard = () => {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const form = useForm<ChatAgentContentFormData>({
    resolver: zodResolver(chatAgentContentSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onChange",
  });
  const { getValues, trigger, control, handleSubmit: submitForm } = form;
  const values = useWatch({ control });
  const { agentId, ensureAgentId } = useChatAgentDraft();
  const { activeChannels, isReady: isTelegramReady } = useTelegramConnection(agentId);
  const { submit, isPending } = useSubmitChatAgent(ensureAgentId);
  const unfilledPlaceholders = useUnfilledPlaceholders([
    values.instructions ?? "",
    values.firstMessage ?? "",
  ]);

  const ensureDraftAgentId = useCallback(
    () => ensureAgentId(getValues("name")),
    [ensureAgentId, getValues]
  );

  const currentStepKey = TEXT_WIZARD_STEPS[step];
  const isLastStep = step === TOTAL_STEPS - 1;
  const isValid =
    isStepValid(currentStepKey, values) &&
    (currentStepKey !== "connect" || isTelegramReady) &&
    (currentStepKey !== "instructions" || unfilledPlaceholders === 0);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const isStepValidated = await trigger(getStepFields(currentStepKey));
    if (!isStepValidated) return;
    if (!isLastStep) {
      setStep(step + 1);
      return;
    }
    await submitForm(submit)();
  };

  const handleBack = (): void => {
    if (step === 0) router.back();
    else setStep(step - 1);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHead
        word="агент"
        title="Новий текстовий агент"
        description={`Крок ${step + 1} з ${TOTAL_STEPS}`}
        actions={<StepIndicator currentStep={step} totalSteps={TOTAL_STEPS} />}
      />
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mx-auto flex w-full max-w-3xl flex-col gap-4"
      >
        <Card className="p-6">
          {currentStepKey === "connect" && (
            <StepConnect form={form} agentId={agentId} ensureAgentId={ensureDraftAgentId} />
          )}
          {currentStepKey === "instructions" && <StepInstructions form={form} />}
          {currentStepKey === "review" && <StepReview form={form} channels={activeChannels} />}
        </Card>
        <div className="flex items-center justify-between gap-3">
          <Button type="button" variant="ghost" onClick={handleBack} disabled={isPending}>
            <ArrowLeft aria-hidden="true" />
            Назад
          </Button>
          <Button type="submit" disabled={isPending || !isValid}>
            {isPending ? "Створення..." : isLastStep ? "Створити агента" : "Далі"}
            {!isLastStep && <ArrowRight aria-hidden="true" />}
          </Button>
        </div>
      </form>
    </div>
  );
};
