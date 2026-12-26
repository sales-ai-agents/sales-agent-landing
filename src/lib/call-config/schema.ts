import { z } from "zod";

import type { Translator } from "@/lib/i18n/types";

export const CALL_TYPE_IDS = ["booking", "support", "sales"] as const;
export type CallTypeId = (typeof CALL_TYPE_IDS)[number];

export const toCallTypeId = (id: string): CallTypeId | null =>
  CALL_TYPE_IDS.find((callType) => callType === id) ?? null;

export const CALL_FIELD_TYPES = ["text", "longText", "phone", "dateTime"] as const;
export type CallFieldType = (typeof CALL_FIELD_TYPES)[number];

export const CALL_FIELD_LABEL_MAX_LENGTH = 60;
export const CALL_FIELDS_MAX_COUNT = 15;

const CALL_FIELD_ID_MAX_LENGTH = 64;

export const buildCallFieldSchema = (t: Translator<"validation">) =>
  z.object({
    id: z.string().min(1).max(CALL_FIELD_ID_MAX_LENGTH),
    label: z
      .string()
      .trim()
      .min(1, t("callFieldLabelRequired"))
      .max(CALL_FIELD_LABEL_MAX_LENGTH, t("maxLength", { max: CALL_FIELD_LABEL_MAX_LENGTH })),
    type: z.enum(CALL_FIELD_TYPES),
    required: z.boolean(),
  });

export type CallField = z.infer<ReturnType<typeof buildCallFieldSchema>>;

export const buildCallFieldsSchema = (t: Translator<"validation">) =>
  z
    .array(buildCallFieldSchema(t))
    .max(CALL_FIELDS_MAX_COUNT, t("callFieldsMax", { max: CALL_FIELDS_MAX_COUNT }));

export interface CallTypeConfig {
  instructions: string;
  fields: CallField[];
}

export const createCallField = (overrides: Partial<CallField> = {}): CallField => ({
  id: crypto.randomUUID(),
  label: "",
  type: "text",
  required: false,
  ...overrides,
});

export const toApiCallFields = (fields: CallField[]): CallField[] =>
  fields.map(({ id, label, type, required }) => ({ id, label: label.trim(), type, required }));

export const areCallFieldsEqual = (first: CallField[], second: CallField[]): boolean =>
  JSON.stringify(toApiCallFields(first)) === JSON.stringify(toApiCallFields(second));
