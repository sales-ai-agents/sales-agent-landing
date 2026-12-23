"use client";

import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

import { useMe } from "@/lib/hooks";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";
import { TOUR_START_ROUTE } from "./tour-steps";

const TourOverlay = dynamic(() => import("./tour-overlay").then((mod) => mod.TourOverlay));

const AUTO_START_DELAY_MS = 1000;

export const OnboardingTour = () => {
  const { data: account } = useMe();
  const pathname = usePathname();
  const accountId = account?.id;
  const status = useOnboardingStore((state) => state.status);
  const start = useOnboardingStore((state) => state.start);
  const hasCompleted = useOnboardingStore(
    (state) => accountId === undefined || state.completedAccountIds.includes(accountId)
  );

  useEffect(() => {
    if (hasCompleted || status !== "idle" || pathname !== TOUR_START_ROUTE) return;
    const timer = setTimeout(start, AUTO_START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [hasCompleted, status, pathname, start]);

  if (status === "idle" || accountId === undefined) return null;

  return (
    <Suspense fallback={null}>
      <TourOverlay accountId={accountId} />
    </Suspense>
  );
};
