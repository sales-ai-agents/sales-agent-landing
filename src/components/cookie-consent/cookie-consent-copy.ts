import { LEGAL_PAGES } from "@/lib/constants";
import type { Locale } from "@/lib/i18n/config";
import { legalPath } from "@/lib/i18n/paths";

interface ConsentCategoryCopy {
  readonly title: string;
  readonly description: string;
}

export interface CookieConsentCopy {
  readonly regionLabel: string;
  readonly title: string;
  readonly text: string;
  readonly policyLabel: string;
  readonly policyHref: string;
  readonly acceptAll: string;
  readonly necessaryOnly: string;
  readonly customise: string;
  readonly save: string;
  readonly close: string;
  readonly alwaysOn: string;
  readonly necessary: ConsentCategoryCopy;
  readonly analytics: ConsentCategoryCopy;
  readonly marketing: ConsentCategoryCopy;
  readonly settingsLink: string;
}

const POLICY_HREF = LEGAL_PAGES.cookiePolicy.href;

const UK: CookieConsentCopy = {
  regionLabel: "Згода на cookie",
  title: "Cookie на сайті",
  text: "Аналітичні та рекламні cookie показують нам, що працює на сайті, і допомагають показувати рекламу тим, кому вона корисна. Вмикаємо їх лише з вашої згоди, необхідні cookie працюють завжди.",
  policyLabel: "Політика cookie",
  policyHref: legalPath("uk", POLICY_HREF),
  acceptAll: "Прийняти всі",
  necessaryOnly: "Лише необхідні",
  customise: "Налаштувати",
  save: "Зберегти вибір",
  close: "Закрити",
  alwaysOn: "Завжди увімкнені",
  necessary: { title: "Необхідні", description: "Вхід у кабінет, сесія, безпека форм." },
  analytics: {
    title: "Аналітика",
    description: "Google Analytics: які сторінки відкривають і що спрацьовує.",
  },
  marketing: {
    title: "Реклама",
    description: "Google Ads: вимірювання реклами та доречні оголошення.",
  },
  settingsLink: "Налаштування cookie",
};

const RU: CookieConsentCopy = {
  regionLabel: "Согласие на cookie",
  title: "Cookie на сайте",
  text: "Аналитические и рекламные cookie показывают нам, что работает на сайте, и помогают показывать рекламу тем, кому она полезна. Включаем их только с вашего согласия, необходимые cookie работают всегда.",
  policyLabel: "Политика cookie",
  policyHref: legalPath("ru", POLICY_HREF),
  acceptAll: "Принять все",
  necessaryOnly: "Только необходимые",
  customise: "Настроить",
  save: "Сохранить выбор",
  close: "Закрыть",
  alwaysOn: "Всегда включены",
  necessary: { title: "Необходимые", description: "Вход в кабинет, сессия, безопасность форм." },
  analytics: {
    title: "Аналитика",
    description: "Google Analytics: какие страницы открывают и что срабатывает.",
  },
  marketing: {
    title: "Реклама",
    description: "Google Ads: измерение рекламы и уместные объявления.",
  },
  settingsLink: "Настройки cookie",
};

const EN: CookieConsentCopy = {
  regionLabel: "Cookie consent",
  title: "Cookies on this site",
  text: "Analytics and advertising cookies show us what works on the site and help us show ads to people who find them useful. We turn them on only with your consent; necessary cookies are always on.",
  policyLabel: "Cookie policy",
  policyHref: legalPath("en", POLICY_HREF),
  acceptAll: "Accept all",
  necessaryOnly: "Necessary only",
  customise: "Customise",
  save: "Save choices",
  close: "Close",
  alwaysOn: "Always on",
  necessary: { title: "Necessary", description: "Signing in, sessions and form security." },
  analytics: {
    title: "Analytics",
    description: "Google Analytics: which pages people open and what works.",
  },
  marketing: {
    title: "Advertising",
    description: "Google Ads: ad measurement and relevant ads.",
  },
  settingsLink: "Cookie settings",
};

const COPY: Readonly<Record<Locale, CookieConsentCopy>> = { uk: UK, ru: RU, en: EN };

export const getCookieConsentCopy = (locale: Locale): CookieConsentCopy => COPY[locale];
