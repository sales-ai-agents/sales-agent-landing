import type { DeepPartial } from "react-hook-form";

import {
  buildCreateAgentBaseSchema,
  contactSelectionIsValid,
  numberSelectionIsValid,
  type CallDirection,
  type CreateAgentFormData,
} from "@/lib/schemas";

export type WizardStep = "basics" | "callType" | "schedule" | "number" | "instructions";

type CreateAgentBaseSchema = ReturnType<typeof buildCreateAgentBaseSchema>;

type StepSchema = ReturnType<CreateAgentBaseSchema["pick"]>;

export type StepSchemas = Record<WizardStep, StepSchema | null>;

const STEP_FIELDS: Record<WizardStep, (keyof CreateAgentFormData)[]> = {
  basics: ["name", "voice"],
  callType: ["contactIds"],
  schedule: [],
  number: ["numberId"],
  instructions: ["instructions", "reportFields", "callType", "callFields"],
};

const ALL_STEPS: WizardStep[] = ["basics", "callType", "schedule", "number", "instructions"];

export const getWizardSteps = (callDirection: CallDirection): WizardStep[] =>
  callDirection === "inbound" ? ALL_STEPS.filter((step) => step !== "schedule") : ALL_STEPS;

export const getStepFields = (step: WizardStep): (keyof CreateAgentFormData)[] => STEP_FIELDS[step];

export const buildStepSchemas = (baseSchema: CreateAgentBaseSchema): StepSchemas =>
  ALL_STEPS.reduce((schemas, step) => {
    const fields = STEP_FIELDS[step];
    if (fields.length === 0) {
      schemas[step] = null;
      return schemas;
    }

    const mask = fields.reduce(
      (shape, field) => ({ ...shape, [field]: true }),
      {} as Partial<Record<keyof CreateAgentFormData, true>>
    );
    schemas[step] = baseSchema.pick(mask);
    return schemas;
  }, {} as StepSchemas);

export const isStepValid = (
  stepSchemas: StepSchemas,
  step: WizardStep,
  values: DeepPartial<CreateAgentFormData>
): boolean => {
  const schema = stepSchemas[step];
  if (schema && !schema.safeParse(values).success) return false;
  if (step === "callType" && !contactSelectionIsValid(values)) return false;
  if (step === "number" && !numberSelectionIsValid(values)) return false;

  return true;
};
