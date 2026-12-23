import { useCallback, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useLocale } from "next-intl";

import { ApiError } from "@/lib/api-client";
import { isAppLocale, type AppLocale } from "@/lib/i18n/config";
import { persistLocale } from "@/lib/i18n/locale-cookie";
import { useApiErrorToast } from "./use-api-error-toast";
import { useUpdateProfile } from "./use-auth";

const NOTHING_TO_UPDATE_CODE = "nothing_to_update";

const isNothingToUpdate = (error: unknown): boolean =>
  error instanceof ApiError && error.code === NOTHING_TO_UPDATE_CODE;

interface InterfaceLanguage {
  readonly locale: AppLocale;
  readonly isSwitching: boolean;
  readonly applyLocale: (locale: AppLocale) => void;
  readonly changeLocale: (locale: AppLocale) => void;
}

export const useInterfaceLanguage = (): InterfaceLanguage => {
  const locale = useLocale();
  const router = useRouter();
  const updateProfile = useUpdateProfile();
  const showApiError = useApiErrorToast();
  const [isSwitching, startTransition] = useTransition();

  const applyLocale = useCallback(
    (nextLocale: AppLocale) => {
      persistLocale(nextLocale);
      startTransition(() => router.refresh());
    },
    [router]
  );

  const changeLocale = useCallback(
    (nextLocale: AppLocale) => {
      if (nextLocale === locale) return;
      applyLocale(nextLocale);
      updateProfile.mutate(
        { ui_language: nextLocale },
        {
          onError: (error) => {
            if (!isNothingToUpdate(error)) showApiError(error, "auth");
          },
        }
      );
    },
    [applyLocale, locale, showApiError, updateProfile]
  );

  return { locale, isSwitching, applyLocale, changeLocale };
};

export const useLocaleSync = (accountLocale: string | null | undefined): void => {
  const { locale, applyLocale } = useInterfaceLanguage();
  const queryClient = useQueryClient();
  const renderedLocale = useRef(locale);
  const accountSynced = useRef(false);

  useEffect(() => {
    if (renderedLocale.current === locale) return;
    renderedLocale.current = locale;
    void queryClient.invalidateQueries();
  }, [locale, queryClient]);

  useEffect(() => {
    if (accountSynced.current || !isAppLocale(accountLocale)) return;
    accountSynced.current = true;
    if (accountLocale !== locale) applyLocale(accountLocale);
  }, [accountLocale, applyLocale, locale]);
};
