export type CustdevStatus = "new" | "in_progress" | "review" | "granted";
export type CustdevStepId = "ease" | "pain" | "missing" | "fix";

export interface CustdevOption {
  code: string;
  label: string;
  exclusive?: boolean;
}

interface CustdevStepBase {
  id: CustdevStepId;
  number: number;
  total: number;
  required: boolean;
  title: string;
  hint?: string;
}

export interface CustdevRatingStep extends CustdevStepBase {
  type: "rating";
  min: number;
  max: number;
  min_label: string;
  max_label: string;
}

export interface CustdevMultiStep extends CustdevStepBase {
  type: "multi";
  options: CustdevOption[];
}

export interface CustdevTextStep extends CustdevStepBase {
  type: "text";
  placeholder: string;
  min_length: number;
  max_length: number;
  note: string;
  submit_label: string;
}

export type CustdevStep = CustdevRatingStep | CustdevMultiStep | CustdevTextStep;

export type CustdevAnswerValue = number | string[] | string;
export type CustdevAnswers = Partial<Record<CustdevStepId, CustdevAnswerValue>>;

export interface CustdevSurveyFinal {
  badge: string;
  title: string;
  text: string;
  button: string;
}

export interface CustdevSurvey {
  id: string;
  bonus_minutes: number;
  review_days: number;
  steps: CustdevStep[];
  final: CustdevSurveyFinal;
}

export interface CustdevBannerResponse {
  ok: boolean;
  show: boolean;
  status: CustdevStatus;
  next_step: CustdevStepId | null;
  answers: CustdevAnswers;
  survey: CustdevSurvey;
}

export interface SaveCustdevStepParams {
  step: CustdevStepId;
  value: CustdevAnswerValue;
}

export interface SaveCustdevStepResponse {
  ok: boolean;
  status: Extract<CustdevStatus, "in_progress" | "review">;
  next_step: CustdevStepId | null;
  answers: CustdevAnswers;
  final?: CustdevSurveyFinal;
}

export interface DismissCustdevParams {
  dismiss: true;
}

export interface DismissCustdevResponse {
  ok: boolean;
  snooze_days?: number;
}
