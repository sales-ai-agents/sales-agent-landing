"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

import { ApiError, AUTH_FLOW_CODES } from "@/lib/api-client";

function isSessionExpired(error: unknown) {
  return error instanceof ApiError && error.status === 401 && !AUTH_FLOW_CODES.has(error.code);
}

const AUTH_ME_QUERY_KEY = ["auth", "me"] as const;

const SESSION_EXPIRED_TOAST_ID = "session-expired";

const isAuthMeQuery = (queryKey: readonly unknown[]): boolean =>
  queryKey[0] === AUTH_ME_QUERY_KEY[0] && queryKey[1] === AUTH_ME_QUERY_KEY[1];

function handleSessionExpired(queryClient: QueryClient, message: string) {
  if (queryClient.getQueryData(AUTH_ME_QUERY_KEY) === null) return;

  toast.error(message, { id: SESSION_EXPIRED_TOAST_ID });
  queryClient.setQueryData(AUTH_ME_QUERY_KEY, null);
}

function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (error instanceof ApiError) {
            if (error.status === 401 || error.status === 403) return false;
          }
          return failureCount < 2;
        },
      },
    },
  });
}

function useSessionExpiryNotifications(queryClient: QueryClient) {
  const t = useTranslations("errors.common");

  useEffect(() => {
    const notify = (error: unknown) => {
      if (isSessionExpired(error)) handleSessionExpired(queryClient, t("session_expired"));
    };

    const unsubscribeQueries = queryClient.getQueryCache().subscribe((event) => {
      if (event.type !== "updated" || event.action.type !== "error") return;
      if (isAuthMeQuery(event.query.queryKey)) return;
      notify(event.action.error);
    });

    const unsubscribeMutations = queryClient.getMutationCache().subscribe((event) => {
      if (event.type !== "updated" || event.action.type !== "error") return;
      notify(event.action.error);
    });

    return () => {
      unsubscribeQueries();
      unsubscribeMutations();
    };
  }, [queryClient, t]);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(makeQueryClient);

  useSessionExpiryNotifications(queryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </QueryClientProvider>
  );
}
