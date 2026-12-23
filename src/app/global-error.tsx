"use client";

import { useSyncExternalStore } from "react";

import { DEFAULT_LOCALE, toAppLocale, type AppLocale } from "@/lib/i18n/config";
import { readLocaleCookie } from "@/lib/i18n/locale-cookie";
import { negotiateLocale } from "@/lib/i18n/negotiation";

interface GlobalErrorCopy {
  readonly title: string;
  readonly description: string;
  readonly retry: string;
}

const COPY: Readonly<Record<AppLocale, GlobalErrorCopy>> = {
  uk: {
    title: "Щось пішло не так",
    description: "Виникла непередбачена помилка.",
    retry: "Спробувати ще раз",
  },
  en: {
    title: "Something went wrong",
    description: "An unexpected error occurred.",
    retry: "Try again",
  },
};

const subscribe = (): (() => void) => () => undefined;

const readClientLocale = (): AppLocale =>
  toAppLocale(
    negotiateLocale({
      cookie: readLocaleCookie(),
      acceptLanguage: navigator.languages.join(","),
    })
  );

const readServerLocale = (): AppLocale => DEFAULT_LOCALE;

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = useSyncExternalStore(subscribe, readClientLocale, readServerLocale);
  const copy = COPY[locale];

  return (
    <html lang={locale}>
      <body>
        <div
          style={{
            display: "flex",
            minHeight: "100vh",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1rem",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <h2 style={{ fontSize: "1.25rem", fontWeight: 600 }}>{copy.title}</h2>
          <p style={{ color: "#666", fontSize: "0.875rem" }}>{error.message || copy.description}</p>
          <button
            onClick={reset}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "0.375rem",
              border: "1px solid #d1d5db",
              background: "#fff",
              cursor: "pointer",
              fontSize: "0.875rem",
            }}
          >
            {copy.retry}
          </button>
        </div>
      </body>
    </html>
  );
}
