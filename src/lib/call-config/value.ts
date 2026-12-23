import { getCallTypeDefaults, type CallConfigTranslator } from "./defaults";
import { areCallFieldsEqual, type CallField, type CallTypeId } from "./schema";

export interface CallConfigValue {
  callType: CallTypeId | null;
  callFields: CallField[];
  instructions: string;
}

export const buildCallConfigValue = (
  t: CallConfigTranslator,
  callType: CallTypeId
): CallConfigValue => {
  const { instructions, fields } = getCallTypeDefaults(t, callType);

  return { callType, callFields: fields, instructions };
};

export const isCallConfigBlank = ({
  callType,
  callFields,
  instructions,
}: CallConfigValue): boolean =>
  callType === null && callFields.length === 0 && instructions.trim() === "";

export const hasUnsavedCallConfigChanges = (
  t: CallConfigTranslator,
  value: CallConfigValue
): boolean => {
  if (value.callType === null) return !isCallConfigBlank(value);

  const defaults = getCallTypeDefaults(t, value.callType);
  const isInstructionsEdited =
    value.instructions.trim() !== "" && value.instructions !== defaults.instructions;

  return isInstructionsEdited || !areCallFieldsEqual(value.callFields, defaults.fields);
};
