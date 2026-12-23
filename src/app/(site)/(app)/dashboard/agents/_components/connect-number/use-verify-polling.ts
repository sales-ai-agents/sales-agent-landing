"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useApiErrorToast } from "@/lib/hooks";
import { useVerifySip } from "@dashboard/hooks";

const POLL_INTERVAL_MS = 4000;
const POLL_TIMEOUT_MS = 120000;

interface UseVerifyPollingOptions {
  defaultHint?: string;
  onVerified?: () => void;
}

interface UseVerifyPollingResult {
  isPolling: boolean;
  isVerified: boolean;
  hint: string;
  start: (phone: string) => void;
  reset: () => void;
}

export const useVerifyPolling = ({
  defaultHint = "",
  onVerified,
}: UseVerifyPollingOptions = {}): UseVerifyPollingResult => {
  const verifySip = useVerifySip();
  const showApiError = useApiErrorToast();

  const [isPolling, setIsPolling] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollDeadline = useRef(0);
  const sinceRef = useRef<string | undefined>(undefined);
  const phoneRef = useRef("");

  const stopPolling = useCallback((): void => {
    if (pollTimer.current) {
      clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
    setIsPolling(false);
  }, []);

  useEffect(() => stopPolling, [stopPolling]);

  const settleVerified = useCallback((): void => {
    stopPolling();
    setIsVerified(true);
    onVerified?.();
  }, [onVerified, stopPolling]);

  const pollOnce = useCallback((): void => {
    verifySip.mutate(
      { phone: phoneRef.current, since: sinceRef.current },
      {
        onSuccess: (result) => {
          if (result.verified) {
            settleVerified();
            return;
          }
          if (Date.now() >= pollDeadline.current) stopPolling();
        },
        onError: (error) => {
          stopPolling();
          showApiError(error, "number");
        },
      }
    );
  }, [settleVerified, showApiError, stopPolling, verifySip]);

  const start = useCallback(
    (phone: string): void => {
      if (isPolling) return;

      stopPolling();
      setIsVerified(false);
      setIsPolling(true);
      phoneRef.current = phone;
      sinceRef.current = undefined;
      pollDeadline.current = Date.now() + POLL_TIMEOUT_MS;

      verifySip.mutate(
        { phone, start: true },
        {
          onSuccess: (result) => {
            sinceRef.current = result.since;
            if (result.verified) {
              settleVerified();
              return;
            }
            pollTimer.current = setInterval(pollOnce, POLL_INTERVAL_MS);
          },
          onError: (error) => {
            stopPolling();
            showApiError(error, "number");
          },
        }
      );
    },
    [isPolling, pollOnce, settleVerified, showApiError, stopPolling, verifySip]
  );

  const reset = useCallback((): void => {
    stopPolling();
    setIsVerified(false);
    sinceRef.current = undefined;
    phoneRef.current = "";
  }, [stopPolling]);

  return { isPolling, isVerified, hint: defaultHint, start, reset };
};
