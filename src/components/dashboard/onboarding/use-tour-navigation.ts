"use client";

import { useEffect, useEffectEvent } from "react";
import { useRouter } from "next/navigation";

import type { TourStep } from "./tour-steps";

/** Compares the query too: `/dashboard/agents?type=text` must still switch to the voice agents. */
export function useTourNavigation(active: boolean, step: TourStep): void {
  const router = useRouter();
  const navigate = useEffectEvent((route: string) => {
    const { pathname, search } = window.location;
    if (pathname + search !== route) router.push(route, { scroll: false });
  });

  useEffect(() => {
    if (active) navigate(step.route);
  }, [active, step]);
}
