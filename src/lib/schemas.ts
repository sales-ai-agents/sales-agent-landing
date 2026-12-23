import { z } from "zod";

import {
  buildCallFieldsSchema,
  CALL_TYPE_IDS,
  toApiCallFields,
  type CallField,
  type CallTypeId,
} from "@/lib/call-config/schema";
import type { Translator } from "@/lib/i18n/types";
import { PASSWORD_MIN_LENGTH } from "@/lib/password-rules";

type ValidationTranslator = Translator<"validation">;

const NAME_MIN_LENGTH = 2;
const CONFIRMATION_CODE_LENGTH = 6;
const CONTACT_PHONE_MIN_LENGTH = 7;

const buildEmailField = (t: ValidationTranslator) => z.email(t("emailInvalid"));

const buildPasswordField = (t: ValidationTranslator) =>
  z.string().min(PASSWORD_MIN_LENGTH, t("passwordMinLength", { min: PASSWORD_MIN_LENGTH }));

export const buildSignInSchema = (t: ValidationTranslator) =>
  z.object({
    email: buildEmailField(t),
    password: buildPasswordField(t),
  });

export type SignInFormData = z.infer<ReturnType<typeof buildSignInSchema>>;

export const buildSignUpSchema = (t: ValidationTranslator) =>
  z.object({
    name: z.string().min(NAME_MIN_LENGTH, t("nameMinLength", { min: NAME_MIN_LENGTH })),
    email: buildEmailField(t),
    password: buildPasswordField(t),
    termsAccepted: z.boolean().refine((value) => value, t("termsRequired")),
    marketingConsent: z.boolean(),
  });

export type SignUpFormData = z.infer<ReturnType<typeof buildSignUpSchema>>;

export const buildForgotPasswordSchema = (t: ValidationTranslator) =>
  z.object({
    email: buildEmailField(t),
  });

export type ForgotPasswordFormData = z.infer<ReturnType<typeof buildForgotPasswordSchema>>;

export const buildResetPasswordSchema = (t: ValidationTranslator) =>
  z
    .object({
      password: buildPasswordField(t),
      confirmPassword: z.string().min(1, t("confirmPasswordRequired")),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t("passwordsMismatch"),
      path: ["confirmPassword"],
    });

export type ResetPasswordFormData = z.infer<ReturnType<typeof buildResetPasswordSchema>>;

export const buildEmailConfirmSchema = (t: ValidationTranslator) =>
  z.object({
    code: z
      .string()
      .length(CONFIRMATION_CODE_LENGTH, t("codeLength", { length: CONFIRMATION_CODE_LENGTH })),
  });

export type EmailConfirmFormData = z.infer<ReturnType<typeof buildEmailConfirmSchema>>;

export const INSTRUCTIONS_MAX_LENGTH = 4000;
export const REPORT_FIELDS_MAX_LENGTH = 500;

export const CALL_DIRECTIONS = ["inbound", "outbound"] as const;
export type CallDirection = (typeof CALL_DIRECTIONS)[number];

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const ALL_WEEKDAYS: Weekday[] = [...WEEKDAYS];

export const CALLS_PER_DAY_OPTIONS = [10, 20, 50, 100, 200] as const;

export const DEFAULT_SCHEDULE_START = "09:00";
export const DEFAULT_SCHEDULE_END = "18:00";

export const DEFAULT_NUMBER_ID = 0;

const buildAgentConfigShape = (t: ValidationTranslator) => ({
  name: z.string().min(1, t("agentNameRequired")),
  voice: z.string().min(1, t("voiceRequired")),
  callDirection: z.enum(CALL_DIRECTIONS),
  contactIds: z.array(z.number()),
  scheduleStart: z.string(),
  scheduleEnd: z.string(),
  workingDays: z.array(z.enum(WEEKDAYS)),
  callsPerDay: z.number(),
  numberId: z.number(),
  instructions: z
    .string()
    .min(1, t("instructionsRequired"))
    .max(INSTRUCTIONS_MAX_LENGTH, t("maxLength", { max: INSTRUCTIONS_MAX_LENGTH })),
  reportFields: z
    .string()
    .max(REPORT_FIELDS_MAX_LENGTH, t("maxLength", { max: REPORT_FIELDS_MAX_LENGTH })),
  callType: z.enum(CALL_TYPE_IDS).nullable(),
  callFields: buildCallFieldsSchema(t),
});

export const contactSelectionIsValid = (data: {
  callDirection?: CallDirection;
  contactIds?: (number | undefined)[];
}): boolean => data.callDirection === "inbound" || (data.contactIds?.length ?? 0) > 0;

export const numberSelectionIsValid = (data: { numberId?: number }): boolean =>
  (data.numberId ?? 0) > 0;

const isWeekday = (value: string): value is Weekday =>
  (WEEKDAYS as readonly string[]).includes(value);

export const parseWorkingDays = (value: string): Weekday[] =>
  value
    .split(",")
    .map((day) => day.trim())
    .filter(isWeekday);

export const buildCreateAgentBaseSchema = (t: ValidationTranslator) =>
  z.object({
    ...buildAgentConfigShape(t),
    testPhone: z.string(),
  });

export const buildCreateAgentSchema = (t: ValidationTranslator) =>
  buildCreateAgentBaseSchema(t)
    .refine(contactSelectionIsValid, { path: ["contactIds"], message: t("contactsRequired") })
    .refine(numberSelectionIsValid, { path: ["numberId"], message: t("numberRequired") });

export type CreateAgentFormData = z.infer<ReturnType<typeof buildCreateAgentBaseSchema>>;

export const buildEditAgentBaseSchema = (t: ValidationTranslator) =>
  z.object(buildAgentConfigShape(t));

export const buildEditAgentSchema = (t: ValidationTranslator) =>
  buildEditAgentBaseSchema(t)
    .refine(contactSelectionIsValid, { path: ["contactIds"], message: t("contactsRequired") })
    .refine(numberSelectionIsValid, { path: ["numberId"], message: t("numberRequired") });

export type EditAgentFormData = z.infer<ReturnType<typeof buildEditAgentBaseSchema>>;

export interface AgentApiPayload {
  name: string;
  voice: string;
  instructions: string;
  report_fields: string;
  call_type: CallTypeId | null;
  call_fields: CallField[];
  call_direction: CallDirection;
  contact_ids: number[];
  schedule_start?: string;
  schedule_end?: string;
  working_days?: Weekday[];
  calls_per_day?: number;
  number_id: number;
}

export const toAgentApiPayload = (
  data: CreateAgentFormData | EditAgentFormData
): AgentApiPayload => {
  const isOutbound = data.callDirection === "outbound";

  return {
    name: data.name,
    voice: data.voice,
    instructions: data.instructions,
    report_fields: data.reportFields,
    call_type: data.callType,
    call_fields: toApiCallFields(data.callFields),
    call_direction: data.callDirection,
    contact_ids: isOutbound ? data.contactIds : [],
    number_id: data.numberId,
    ...(isOutbound && {
      schedule_start: data.scheduleStart,
      schedule_end: data.scheduleEnd,
      working_days: data.workingDays,
      calls_per_day: data.callsPerDay,
    }),
  };
};

export const buildContactSchema = (t: ValidationTranslator) =>
  z.object({
    name: z.string().min(NAME_MIN_LENGTH, t("contactNameRequired")),
    phone: z.string().min(CONTACT_PHONE_MIN_LENGTH, t("phoneInvalid")),
    email: buildEmailField(t).or(z.literal("")),
  });

export type ContactFormData = z.infer<ReturnType<typeof buildContactSchema>>;

export const FEEDBACK_MESSAGE_MAX_LENGTH = 1000;

export const LEAD_FIELD_MAX_LENGTH = 500;
export const UA_SUBSCRIBER_DIGITS = 9;
