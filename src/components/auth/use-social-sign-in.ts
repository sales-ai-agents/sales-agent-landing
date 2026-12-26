import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useApiErrorToast, useSocialLogin } from "@/lib/hooks";
import { DASHBOARD_HOME_ROUTE } from "@/lib/routes";

export const useSocialSignIn = () => {
  const router = useRouter();
  const t = useTranslations("auth.shared");
  const showApiError = useApiErrorToast();
  const { mutate, isPending } = useSocialLogin();

  const signInWithGoogle = useCallback(
    (idToken: string): void => {
      mutate(
        { provider: "google", id_token: idToken },
        {
          onSuccess: () => {
            toast.success(t("signInSuccess"));
            router.replace(DASHBOARD_HOME_ROUTE);
          },
          onError: (error) => showApiError(error, "auth"),
        }
      );
    },
    [mutate, router, showApiError, t]
  );

  return { signInWithGoogle, isPending };
};
