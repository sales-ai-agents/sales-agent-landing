import Script from "next/script";
import { CookieConsentBanner } from "@/components/cookie-consent/cookie-consent-banner";
import { ServerHtmlOnly } from "@/components/server-html-only";
import { buildConsentScript } from "@/lib/cookie-consent";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

type AnalyticsStrategy = "afterInteractive" | "lazyOnload";

interface GoogleAnalyticsProps {
  strategy?: AnalyticsStrategy;
  locale?: Locale;
  bannerClassName?: string;
}

export function GoogleAnalytics({
  strategy = "afterInteractive",
  locale = DEFAULT_LOCALE,
  bannerClassName,
}: GoogleAnalyticsProps) {
  if (!GA_ID) return null;

  return (
    <>
      <ServerHtmlOnly>
        <Script
          id="google-analytics-consent"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: buildConsentScript() }}
        />
      </ServerHtmlOnly>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy={strategy} />
      <Script
        id="google-analytics"
        strategy={strategy}
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', ${JSON.stringify(GA_ID)});
          `,
        }}
      />
      <CookieConsentBanner locale={locale} className={bannerClassName} />
    </>
  );
}
