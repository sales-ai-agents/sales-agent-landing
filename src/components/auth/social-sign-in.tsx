"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui";
import { useAuthProviders, useIsInAppBrowser } from "@/lib/hooks";
import { AuthDivider } from "./auth-divider";
import { GitHubLoginButton } from "./github-login-button";
import { GoogleLoginButton } from "./google-login-button";
import { useSocialSignIn } from "./use-social-sign-in";

const SOCIAL_PROVIDERS = ["google", "github"] as const;

interface SocialSignInProps {
  consent?: ReactNode;
}

export const SocialSignIn = ({ consent }: SocialSignInProps) => {
  const t = useTranslations("auth.socialLogin");
  const { data: available, isLoading } = useAuthProviders();
  const isInAppBrowser = useIsInAppBrowser();
  const { signInWithGoogle, isPending } = useSocialSignIn();
  const showGoogle = Boolean(available?.google) && !isInAppBrowser;
  const showGitHub = Boolean(available?.github);
  const consentNote = consent && (
    <p className="text-muted-foreground text-xs leading-relaxed">{consent}</p>
  );

  // The consent covers the email form too, so it stays even when no provider is available.
  if (!isLoading && !showGoogle && !showGitHub) {
    return consentNote ? <div className="mb-6">{consentNote}</div> : null;
  }

  return (
    <div className="mb-6 space-y-6">
      <div className="space-y-3">
        {isLoading ? (
          SOCIAL_PROVIDERS.map((provider) => (
            <Skeleton key={provider} className="h-10 rounded-full" aria-hidden="true" />
          ))
        ) : (
          <>
            {showGoogle && <GoogleLoginButton onToken={signInWithGoogle} />}
            {showGitHub && <GitHubLoginButton disabled={isPending} />}
          </>
        )}
        {consentNote}
      </div>
      <AuthDivider label={t("divider")} />
    </div>
  );
};
