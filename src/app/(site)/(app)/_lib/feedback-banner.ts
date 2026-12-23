export type FeedbackPromoStage = "create_agent" | "test_call" | "leave_feedback";
export type FeedbackStepState = "done" | "current" | "upcoming";

interface FeedbackStageInput {
  hasAgent: boolean;
  hasCalls: boolean;
}

export const FEEDBACK_STAGES: readonly FeedbackPromoStage[] = [
  "create_agent",
  "test_call",
  "leave_feedback",
];

export const FEEDBACK_STAGE_HREFS: Record<FeedbackPromoStage, string | null> = {
  create_agent: "/dashboard/agents/create",
  test_call: "/dashboard/agents",
  leave_feedback: null,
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
  const stepIndex = FEEDBACK_STAGES.indexOf(stepStage);
  const currentIndex = FEEDBACK_STAGES.indexOf(currentStage);
  if (stepIndex < currentIndex) return "done";
  return stepIndex === currentIndex ? "current" : "upcoming";
};
