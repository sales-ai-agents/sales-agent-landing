import type { DeepPartial } from "react-hook-form";

import type {
  ChatAgentContentFormData,
  ChatAgentContentSchema,
} from "../../../_lib/chat-agent-schema";

export const TEXT_WIZARD_STEPS = ["connect", "instructions", "review"] as const;

type TextWizardStep = (typeof TEXT_WIZARD_STEPS)[number];

const STEP_FIELDS: Record<TextWizardStep, (keyof ChatAgentContentFormData)[]> = {
  connect: ["name"],
  instructions: ["template", "instructions", "firstMessage"],
  review: [],
};

export const getStepFields = (step: TextWizardStep): (keyof ChatAgentContentFormData)[] =>
  STEP_FIELDS[step];

export const isStepValid = (
  schema: ChatAgentContentSchema,
  step: TextWizardStep,
  values: DeepPartial<ChatAgentContentFormData>
): boolean => {
  const fields = STEP_FIELDS[step];
  if (fields.length === 0) return true;
  const mask = Object.fromEntries(fields.map((field) => [field, true])) as Partial<
    Record<keyof ChatAgentContentFormData, true>
  >;
  return schema.pick(mask).safeParse(values).success;
};
