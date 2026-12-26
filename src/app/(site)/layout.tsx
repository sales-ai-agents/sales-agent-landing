import type { Metadata } from "next";
import { Geologica, Inter, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Providers } from "@/app/providers";
import { Toaster } from "@/components/ui";
import { GoogleAnalytics } from "@/app/google-analytics";
import { SignupSourceTracker } from "@/components/signup-source-tracker";
import { pickMessages } from "@/lib/i18n/pick-messages";
import { buildOgImage, NOINDEX_ROBOTS } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "@/app/globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

const geologica = Geologica({
  variable: "--font-geologica",
  subsets: ["latin", "cyrillic"],
  weight: "variable",
  axes: ["CRSV", "SHRP"],
  preload: false,
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
  preload: false,
});

const actayWideBold = localFont({
  src: "../../fonts/ActayWide-Bold.woff2",
  variable: "--font-actay-wide",
  weight: "700",
  display: "swap",
  fallback: ["Inter", "sans-serif"],
});

const OG_IMAGE = buildOgImage(SITE_NAME);

const SITE_NAMESPACES = ["common", "errors", "validation", "auth"] as const;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  applicationName: SITE_NAME,
  robots: NOINDEX_ROBOTS,
  openGraph: { type: "website", siteName: SITE_NAME, images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${actayWideBold.variable} ${geologica.variable} ${jetBrainsMono.variable}`}
    >
      <body suppressHydrationWarning>
        <GoogleAnalytics locale={locale} />
        <SignupSourceTracker />
        <NextIntlClientProvider messages={pickMessages(messages, SITE_NAMESPACES)}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
