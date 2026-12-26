"use client";

import { useEffect, useRef, useState } from "react";
import { GoogleLogin, GoogleOAuthProvider, type CredentialResponse } from "@react-oauth/google";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
/** Google renders the button itself and caps its width at 400 px. */
const GOOGLE_BUTTON_MAX_WIDTH = 400;

interface GoogleLoginButtonProps {
  onToken: (idToken: string) => void;
}

/** Every new width makes Google initialise and draw the button again, so resizes are settled first. */
const RESIZE_SETTLE_MS = 200;

const useContainerWidth = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const measure = (): void =>
      setWidth(Math.min(Math.floor(container.clientWidth), GOOGLE_BUTTON_MAX_WIDTH));
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(measure, RESIZE_SETTLE_MS);
    });
    measure();
    observer.observe(container);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return { containerRef, width };
};

export function GoogleLoginButton({ onToken }: GoogleLoginButtonProps) {
  const t = useTranslations("auth.socialLogin");
  const locale = useLocale();
  const { containerRef, width } = useContainerWidth();

  const handleSuccess = ({ credential }: CredentialResponse): void => {
    if (credential) onToken(credential);
    else toast.error(t("googleTokenMissing"));
  };

  return (
    <div ref={containerRef} className="flex h-10 w-full justify-center">
      {width > 0 && (
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID} locale={locale}>
          <GoogleLogin
            text="continue_with"
            shape="pill"
            width={width}
            logo_alignment="center"
            onSuccess={handleSuccess}
            onError={() => toast.error(t("googleFailed"))}
          />
        </GoogleOAuthProvider>
      )}
    </div>
  );
}
