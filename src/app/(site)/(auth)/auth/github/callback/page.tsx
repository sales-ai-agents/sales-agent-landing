"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useApiErrorToast, useSocialLogin } from "@/lib/hooks";
import { GITHUB_STATE_KEY } from "@/components/auth/github-login-button";
import { DASHBOARD_HOME_ROUTE } from "@/lib/routes";

function GitHubCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("auth");
  const showApiError = useApiErrorToast();
  const socialLogin = useSocialLogin();
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    if (error) {
      processedRef.current = true;
      toast.error(t("githubCallback.cancelled"));
      router.replace("/sign-in");
      return;
    }

    const savedState = sessionStorage.getItem(GITHUB_STATE_KEY);
    sessionStorage.removeItem(GITHUB_STATE_KEY);

    if (!state || state !== savedState) {
      processedRef.current = true;
      toast.error(t("oauth.stateMismatch"));
      router.replace("/sign-in");
      return;
    }

    if (!code) {
      processedRef.current = true;
      toast.error(t("oauth.codeMissing"));
      router.replace("/sign-in");
      return;
    }

    processedRef.current = true;

    socialLogin.mutate(
      { provider: "github", code },
      {
        onSuccess: () => {
          toast.success(t("shared.signInSuccess"));
          router.replace(DASHBOARD_HOME_ROUTE);
        },
        onError: (err) => {
          showApiError(err, "auth");
          router.replace("/sign-in");
        },
      }
    );
  }, [searchParams, socialLogin, router, t, showApiError]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="border-primary mx-auto h-8 w-8 animate-spin rounded-full border-4 border-t-transparent" />
        <p className="text-muted-foreground mt-4 text-sm">{t("githubCallback.finishing")}</p>
      </div>
    </div>
  );
}

export default function GitHubCallbackPage() {
  const tCommon = useTranslations("common");
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <div className="border-primary mx-auto h-8 w-8 animate-spin rounded-full border-4 border-t-transparent" />
            <p className="text-muted-foreground mt-4 text-sm">{tCommon("status.loading")}</p>
          </div>
        </div>
      }
    >
      <GitHubCallbackContent />
    </Suspense>
  );
}
