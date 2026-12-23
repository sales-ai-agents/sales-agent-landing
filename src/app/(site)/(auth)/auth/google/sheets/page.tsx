"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useErrorMessages } from "@/lib/hooks";
import {
  clearGoogleSheetsOAuthState,
  verifyGoogleSheetsOAuthState,
} from "@/lib/google-sheets-oauth";
import { useConnectGoogleSheets } from "@dashboard/hooks";

const INTEGRATIONS_ROUTE = "/dashboard/integrations";

const CallbackLoader = ({ message }: { message: string }) => (
  <div className="flex min-h-screen items-center justify-center">
    <div className="text-center">
      <div className="border-primary mx-auto h-8 w-8 animate-spin rounded-full border-4 border-t-transparent" />
      <p className="text-muted-foreground mt-4 text-sm">{message}</p>
    </div>
  </div>
);

const GoogleSheetsCallbackContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("auth");
  const errorMessages = useErrorMessages();
  const connectGoogleSheets = useConnectGoogleSheets();
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    const failAndRedirect = (message: string): void => {
      clearGoogleSheetsOAuthState();
      toast.error(message);
      router.replace(INTEGRATIONS_ROUTE);
    };

    if (error) {
      failAndRedirect(t("googleSheetsCallback.cancelled"));
      return;
    }

    if (!verifyGoogleSheetsOAuthState(state)) {
      failAndRedirect(t("oauth.stateMismatch"));
      return;
    }

    if (!code) {
      failAndRedirect(t("oauth.codeMissing"));
      return;
    }

    connectGoogleSheets.mutate(
      { code },
      {
        onSuccess: () => {
          toast.success(t("googleSheetsCallback.connected"));
          router.replace(INTEGRATIONS_ROUTE);
        },
        onError: (err) => {
          toast.error(errorMessages.fromError(err, "googleSheets"));
          router.replace(INTEGRATIONS_ROUTE);
        },
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, router]);

  return <CallbackLoader message={t("googleSheetsCallback.connecting")} />;
};

const GoogleSheetsCallbackPage = () => {
  const tCommon = useTranslations("common");
  return (
    <Suspense fallback={<CallbackLoader message={tCommon("status.loading")} />}>
      <GoogleSheetsCallbackContent />
    </Suspense>
  );
};

export default GoogleSheetsCallbackPage;
