import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { Step } from "onborda";

export const TOUR_NAME = "dashboard-welcome";

type WelcomeStepKey = "welcome" | "navigation" | "createAgent" | "stats";

interface WelcomeStepConfig extends Omit<Step, "title" | "content"> {
  key: WelcomeStepKey;
}

const DASHBOARD_WELCOME_STEPS: readonly WelcomeStepConfig[] = [
  {
    key: "welcome",
    icon: "👋",
    selector: "#onboarding-dashboard-header",
    side: "bottom-left",
    showControls: true,
    pointerPadding: 12,
    pointerRadius: 16,
  },
  {
    key: "navigation",
    icon: "🧭",
    selector: "#onboarding-sidebar-nav",
    side: "right",
    showControls: true,
    pointerPadding: 8,
    pointerRadius: 12,
  },
  {
    key: "createAgent",
    icon: "🤖",
    selector: "#onboarding-create-agent-btn",
    side: "bottom-right",
    showControls: true,
    pointerPadding: 10,
    pointerRadius: 12,
  },
  {
    key: "stats",
    icon: "📊",
    selector: "#onboarding-stats-cards",
    side: "bottom",
    showControls: true,
    pointerPadding: 10,
    pointerRadius: 16,
  },
];

export const useDashboardWelcomeSteps = (): Step[] => {
  const t = useTranslations("onboarding.steps");

  return useMemo(
    () =>
      DASHBOARD_WELCOME_STEPS.map(({ key, ...step }) => ({
        ...step,
        title: t(`${key}.title`),
        content: t(`${key}.content`),
      })),
    [t]
  );
};
