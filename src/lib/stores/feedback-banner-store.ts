"use client";

import { create } from "zustand";

interface FeedbackBannerState {
  isReviewClosed: boolean;
  closeReview: () => void;
}

export const useFeedbackBannerStore = create<FeedbackBannerState>((set) => ({
  isReviewClosed: false,
  closeReview: () => set({ isReviewClosed: true }),
}));
