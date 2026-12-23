import type { AppLocale } from "@/lib/i18n/config";
import type messages from "@/messages/uk";

declare module "next-intl" {
  interface AppConfig {
    Locale: AppLocale;
    Messages: typeof messages;
  }
}
