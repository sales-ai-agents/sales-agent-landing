"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/** `closing` lasts while the snake flows back into the help button after the card is gone. */
export type TourStatus = "idle" | "running" | "closing";

interface PersistedOnboarding {
  completedAccountIds: number[];
}

interface OnboardingState extends PersistedOnboarding {
  status: TourStatus;
  stepIndex: number;
  start: () => void;
  goToStep: (index: number) => void;
  /** The tour was finished or dismissed; it will not start by itself for this account again. */
  finish: (accountId: number) => void;
  settle: () => void;
}

const STORAGE_VERSION = 1;

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      completedAccountIds: [],
      status: "idle",
      stepIndex: 0,
      start: () => set({ status: "running", stepIndex: 0 }),
      goToStep: (index) => set({ stepIndex: index }),
      finish: (accountId) =>
        set((state) => ({
          status: "closing",
          completedAccountIds: state.completedAccountIds.includes(accountId)
            ? state.completedAccountIds
            : [...state.completedAccountIds, accountId],
        })),
      settle: () => set({ status: "idle", stepIndex: 0 }),
    }),
    {
      name: "calls4u-onboarding",
      version: STORAGE_VERSION,
      partialize: ({ completedAccountIds }): PersistedOnboarding => ({ completedAccountIds }),
      // Version 0 stored a per-browser flag for the old tour; the new tour starts fresh.
      migrate: (): PersistedOnboarding => ({ completedAccountIds: [] }),
    }
  )
);
