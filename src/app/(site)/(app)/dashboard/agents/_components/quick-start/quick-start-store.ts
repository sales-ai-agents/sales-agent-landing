"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { TemplateDraft } from "../../_lib/template-draft";

export interface QuickStartData {
  readonly templateId: string;
  readonly siteUrl: string;
  readonly facts: readonly string[];
  readonly draft: TemplateDraft | null;
  readonly company: string;
  /** Empty until the website fill returns its own; the template's are used until then. */
  readonly reportFields: string;
  readonly voice: string;
}

interface QuickStartState {
  ownerId: number | null;
  data: QuickStartData;
  update: (ownerId: number, patch: Partial<QuickStartData>) => void;
  clear: () => void;
}

export const EMPTY_QUICK_START: QuickStartData = {
  templateId: "",
  siteUrl: "",
  facts: [],
  draft: null,
  company: "",
  reportFields: "",
  voice: "",
};

/** Kept for the browser tab, so that a visit to /email-confirm does not lose what was typed. */
export const useQuickStartStore = create<QuickStartState>()(
  persist(
    (set) => ({
      ownerId: null,
      data: EMPTY_QUICK_START,
      update: (ownerId, patch) =>
        set((state) => ({
          ownerId,
          data: { ...(state.ownerId === ownerId ? state.data : EMPTY_QUICK_START), ...patch },
        })),
      clear: () => set({ ownerId: null, data: EMPTY_QUICK_START }),
    }),
    { name: "calls4u-quick-start", storage: createJSONStorage(() => sessionStorage) }
  )
);
