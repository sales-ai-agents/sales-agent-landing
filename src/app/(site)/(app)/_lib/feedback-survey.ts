import { z } from "zod";

import { FEEDBACK_MESSAGE_MAX_LENGTH } from "@/lib/schemas";
import type { SubmitCustdevParams } from "@dashboard/types";

export const FEEDBACK_BONUS_MINUTES = 20;
export const SURVEY_COMMENT_MIN_LENGTH = 10;
export const UNSET_RATING = 0;

export const SURVEY_RATINGS = [1, 2, 3, 4, 5] as const;

export const FRICTION_CODES = [
  "agent_creation",
  "scenario",
  "number_connection",
  "contacts_import",
  "billing",
  "statistics",
  "all_clear",
  "other",
] as const;

export const MISSING_CODES = [
  "crm_integration",
  "voices",
  "ready_scenarios",
  "detailed_reports",
  "mobile_app",
  "setup_hints",
  "other",
] as const;

export type FrictionCode = (typeof FRICTION_CODES)[number];
export type MissingCode = (typeof MISSING_CODES)[number];

export const FRICTION_EXCLUSIVE_CODE: FrictionCode = "all_clear";

export const FRICTION_LABELS: Record<FrictionCode, string> = {
  agent_creation: "Створення агента",
  scenario: "Сценарій та інструкції",
  number_connection: "Підключення номера",
  contacts_import: "Контакти та імпорт",
  billing: "Баланс і оплата",
  statistics: "Статистика та звіти",
  all_clear: "Усе зрозуміло",
  other: "Інше",
};

export const MISSING_LABELS: Record<MissingCode, string> = {
  crm_integration: "Інтеграції з моєю CRM",
  voices: "Більше голосів",
  ready_scenarios: "Готових сценаріїв",
  detailed_reports: "Детальніших звітів",
  mobile_app: "Мобільного застосунку",
  setup_hints: "Підказок під час налаштування",
  other: "Інше",
};

export const feedbackSurveySchema = z.object({
  rating: z.number().int().min(1).max(SURVEY_RATINGS.length),
  friction: z.array(z.enum(FRICTION_CODES)).min(1),
  missing: z.array(z.enum(MISSING_CODES)).min(1),
  comment: z.string().trim().min(SURVEY_COMMENT_MIN_LENGTH).max(FEEDBACK_MESSAGE_MAX_LENGTH),
});

export type FeedbackSurveyValues = z.infer<typeof feedbackSurveySchema>;
export type FeedbackSurveyField = keyof FeedbackSurveyValues;

export const FEEDBACK_SURVEY_DEFAULTS: FeedbackSurveyValues = {
  rating: UNSET_RATING,
  friction: [],
  missing: [],
  comment: "",
};

export interface SurveyQuestion {
  field: FeedbackSurveyField;
  title: string;
  hint: string;
}

export const SURVEY_QUESTIONS: readonly SurveyQuestion[] = [
  {
    field: "rating",
    title: "Наскільки зручно вам користуватися Calls4U?",
    hint: "Оцініть від 1 до 5",
  },
  {
    field: "friction",
    title: "Де вам було незручно або незрозуміло?",
    hint: "Можна обрати кілька",
  },
  {
    field: "missing",
    title: "Чого вам бракує в Calls4U?",
    hint: "Можна обрати кілька",
  },
  {
    field: "comment",
    title: "Що нам виправити в першу чергу?",
    hint: "Кілька слів своїми словами. Ми читаємо кожну відповідь",
  },
];

export const SURVEY_STEP_COUNT = SURVEY_QUESTIONS.length;
export const SURVEY_LAST_STEP = SURVEY_STEP_COUNT - 1;

export const isSurveyStepValid = (step: number, values: FeedbackSurveyValues): boolean => {
  const { field } = SURVEY_QUESTIONS[step];
  return feedbackSurveySchema.shape[field].safeParse(values[field]).success;
};

export const toggleSurveyOption = <TCode extends string>(
  selected: readonly TCode[],
  code: TCode,
  exclusiveCode?: TCode
): TCode[] => {
  if (selected.includes(code)) return selected.filter((item) => item !== code);
  if (code === exclusiveCode) return [code];
  return [...selected.filter((item) => item !== exclusiveCode), code];
};

export const toSubmitCustdevParams = (values: FeedbackSurveyValues): SubmitCustdevParams => ({
  rating: values.rating,
  friction: values.friction,
  missing: values.missing,
  comment: values.comment,
});
