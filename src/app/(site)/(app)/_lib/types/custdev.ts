import type { FrictionCode, MissingCode } from "../feedback-survey";

export interface CustdevBannerResponse {
  ok: boolean;
  show: boolean;
}

export interface DismissCustdevParams {
  dismiss: true;
}

export interface DismissCustdevResponse {
  ok: boolean;
  snooze_days?: number;
}

export interface SubmitCustdevParams {
  rating: number;
  friction: FrictionCode[];
  missing: MissingCode[];
  comment: string;
}

export interface SubmitCustdevResponse {
  ok: boolean;
}
