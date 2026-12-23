import type { Messages } from "next-intl";

import type { Translator } from "@/lib/i18n/types";
import {
  CALL_TYPE_IDS,
  type CallField,
  type CallFieldType,
  type CallTypeConfig,
  type CallTypeId,
} from "./schema";

export type CallConfigTranslator = Translator<"callConfig">;

export interface CallTypeDefinition {
  id: CallTypeId;
  title: string;
  description: string;
  defaults: CallTypeConfig;
}

type DefaultFieldLabel = keyof Messages["callConfig"]["defaultFields"];

interface DefaultFieldSpec {
  id: string;
  label: DefaultFieldLabel;
  type: CallFieldType;
  required: boolean;
}

const defaultField = (
  id: string,
  label: DefaultFieldLabel,
  type: CallFieldType,
  required: boolean
): DefaultFieldSpec => ({ id, label, type, required });

const DEFAULT_FIELDS: Record<CallTypeId, readonly DefaultFieldSpec[]> = {
  booking: [
    defaultField("booking-date-time", "dateTime", "dateTime", true),
    defaultField("booking-phone", "callerPhone", "phone", true),
    defaultField("booking-name", "name", "text", true),
    defaultField("booking-purpose", "purpose", "text", true),
    defaultField("booking-notes", "notes", "longText", false),
  ],
  support: [
    defaultField("support-name", "name", "text", true),
    defaultField("support-phone", "callerPhone", "phone", true),
    defaultField("support-issue", "issue", "longText", true),
    defaultField("support-order", "orderNumber", "text", false),
    defaultField("support-notes", "notes", "longText", false),
  ],
  sales: [
    defaultField("sales-name", "name", "text", true),
    defaultField("sales-phone", "callerPhone", "phone", true),
    defaultField("sales-interest", "interest", "text", true),
    defaultField("sales-budget", "budget", "text", false),
    defaultField("sales-callback", "callbackTime", "dateTime", false),
    defaultField("sales-notes", "notes", "longText", false),
  ],
};

export const DEFAULT_CALL_TYPE_ID: CallTypeId = "booking";

const resolveCallTypeId = (id: CallTypeId): CallTypeId =>
  CALL_TYPE_IDS.includes(id) ? id : DEFAULT_CALL_TYPE_ID;

export const getCallTypeDefaults = (t: CallConfigTranslator, id: CallTypeId): CallTypeConfig => {
  const callTypeId = resolveCallTypeId(id);

  return {
    instructions: t(`types.${callTypeId}.instructions`),
    fields: DEFAULT_FIELDS[callTypeId].map((field): CallField => ({
      ...field,
      label: t(`defaultFields.${field.label}`),
    })),
  };
};

export const getCallTypeDefinition = (
  t: CallConfigTranslator,
  id: CallTypeId
): CallTypeDefinition => {
  const callTypeId = resolveCallTypeId(id);

  return {
    id: callTypeId,
    title: t(`types.${callTypeId}.title`),
    description: t(`types.${callTypeId}.description`),
    defaults: getCallTypeDefaults(t, callTypeId),
  };
};

export const buildCallTypes = (t: CallConfigTranslator): CallTypeDefinition[] =>
  CALL_TYPE_IDS.map((id) => getCallTypeDefinition(t, id));
