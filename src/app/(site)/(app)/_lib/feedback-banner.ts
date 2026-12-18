import { pluralizeUk } from "@/lib/utils";

export type FeedbackPromoStage = "create_agent" | "test_call" | "leave_feedback";
export type FeedbackStepState = "done" | "current" | "upcoming";

interface FeedbackStageInput {
  hasAgent: boolean;
  hasCalls: boolean;
}

interface FeedbackStageContent {
  description: string;
  ctaLabel: string;
  ctaHref: string | null;
}

export const FEEDBACK_STEPS: readonly { stage: FeedbackPromoStage; label: string }[] = [
  { stage: "create_agent", label: "Створіть агента" },
  { stage: "test_call", label: "Перевірте його тестовим дзвінком" },
  { stage: "leave_feedback", label: "Розкажіть, що покращити" },
];

const INTRO_DESCRIPTION =
  "Спробуйте сервіс, а потім розкажіть, що було незручно і що нам виправити";

export const FEEDBACK_STAGE_CONTENT: Record<FeedbackPromoStage, FeedbackStageContent> = {
  create_agent: {
    description: INTRO_DESCRIPTION,
    ctaLabel: "Створити агента",
    ctaHref: "/dashboard/agents/create",
  },
  test_call: {
    description: INTRO_DESCRIPTION,
    ctaLabel: "Зробити тестовий дзвінок",
    ctaHref: "/dashboard/agents",
  },
  leave_feedback: {
    description:
      "Ви вже спробували сервіс. Розкажіть, що було незручно. Ми прочитаємо відповіді й нарахуємо хвилини",
    ctaLabel: "Залишити відгук",
    ctaHref: null,
  },
};

export const resolveFeedbackStage = ({
  hasAgent,
  hasCalls,
}: FeedbackStageInput): FeedbackPromoStage => {
  if (!hasAgent) return "create_agent";
  if (!hasCalls) return "test_call";
  return "leave_feedback";
};

export const resolveFeedbackStepState = (
  stepStage: FeedbackPromoStage,
  currentStage: FeedbackPromoStage
): FeedbackStepState => {
  const stepIndex = FEEDBACK_STEPS.findIndex((step) => step.stage === stepStage);
  const currentIndex = FEEDBACK_STEPS.findIndex((step) => step.stage === currentStage);
  if (stepIndex < currentIndex) return "done";
  return stepIndex === currentIndex ? "current" : "upcoming";
};

export const formatBonusMinutes = (minutes: number): string =>
  `${minutes} ${pluralizeUk(minutes, ["хвилину", "хвилини", "хвилин"])}`;

export const formatReviewDays = (days: number): string =>
  `${days} ${pluralizeUk(days, ["робочого дня", "робочих днів", "робочих днів"])}`;
