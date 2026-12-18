import { z } from "zod";

import type {
  CustdevAnswerValue,
  CustdevOption,
  CustdevStep,
  CustdevStepId,
} from "@dashboard/types";

const buildStepSchema = (step: CustdevStep): z.ZodType => {
  switch (step.type) {
    case "rating":
      return z.number().int().min(step.min).max(step.max);
    case "multi":
      return z.array(z.string()).min(1);
    case "text":
      return z.string().trim().min(step.min_length).max(step.max_length);
  }
};

export const isStepAnswerValid = (
  step: CustdevStep,
  value: CustdevAnswerValue | undefined
): boolean => buildStepSchema(step).safeParse(value).success;

export const findStepIndex = (
  steps: readonly CustdevStep[],
  stepId: CustdevStepId | null
): number =>
  Math.max(
    steps.findIndex((step) => step.id === stepId),
    0
  );

export const toggleOption = (
  selected: readonly string[],
  option: CustdevOption,
  options: readonly CustdevOption[]
): string[] => {
  if (selected.includes(option.code)) return selected.filter((code) => code !== option.code);
  if (option.exclusive) return [option.code];
  const exclusiveCodes = new Set(options.filter((item) => item.exclusive).map((item) => item.code));
  return [...selected.filter((code) => !exclusiveCodes.has(code)), option.code];
};
