"use client";

import { useEffect } from "react";

import { subscribeToConsent } from "@/lib/cookie-consent";
import { captureSignupSource } from "@/lib/signup-source";

export function SignupSourceTracker(): null {
  useEffect(() => {
    captureSignupSource();
    return subscribeToConsent(captureSignupSource);
  }, []);

  return null;
}
