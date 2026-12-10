export const CONSENT_STORAGE_KEY = "c4u_cookie_consent";
export const CONSENT_VERSION = 1;
export const CONSENT_MAX_AGE_DAYS = 180;
export const CONSENT_CHANGE_EVENT = "c4u:cookie-consent-change";
export const OPEN_COOKIE_SETTINGS_EVENT = "c4u:open-cookie-settings";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ConsentChoice {
  readonly analytics: boolean;
  readonly marketing: boolean;
}

interface StoredConsent extends ConsentChoice {
  readonly version: number;
  readonly savedAt: number;
}

type ConsentState = "granted" | "denied";

interface GtagConsent {
  readonly analytics_storage: ConsentState;
  readonly ad_storage: ConsentState;
  readonly ad_user_data: ConsentState;
  readonly ad_personalization: ConsentState;
}

type Gtag = (command: string, ...args: unknown[]) => void;

export const ACCEPT_ALL: ConsentChoice = { analytics: true, marketing: true };
export const NECESSARY_ONLY: ConsentChoice = { analytics: false, marketing: false };

const toState = (granted: boolean): ConsentState => (granted ? "granted" : "denied");

export const toGtagConsent = (choice: ConsentChoice): GtagConsent => ({
  analytics_storage: toState(choice.analytics),
  ad_storage: toState(choice.marketing),
  ad_user_data: toState(choice.marketing),
  ad_personalization: toState(choice.marketing),
});

const isStoredConsent = (value: unknown): value is StoredConsent => {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    record.version === CONSENT_VERSION &&
    typeof record.analytics === "boolean" &&
    typeof record.marketing === "boolean" &&
    typeof record.savedAt === "number"
  );
};

const isFresh = (consent: StoredConsent): boolean =>
  Date.now() - consent.savedAt < CONSENT_MAX_AGE_DAYS * DAY_MS;

export const readConsentRaw = (): string | null => {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const parseConsent = (raw: string | null): ConsentChoice | null => {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isStoredConsent(parsed) || !isFresh(parsed)) return null;
    return { analytics: parsed.analytics, marketing: parsed.marketing };
  } catch {
    return null;
  }
};

interface GtagWindow {
  gtag?: Gtag;
  dataLayer?: ArrayLike<unknown>[];
}

const gtagWindow = (): GtagWindow => window as unknown as GtagWindow;

const isAnalyticsConfigured = (): boolean =>
  Array.from(gtagWindow().dataLayer ?? []).some((command) => command?.[0] === "config");

const applyToGtag = (choice: ConsentChoice, previous: ConsentChoice | null): void => {
  const { gtag } = gtagWindow();
  if (!gtag) return;
  gtag("consent", "update", toGtagConsent(choice));

  const newlyGranted = choice.analytics && !previous?.analytics;
  if (newlyGranted && isAnalyticsConfigured()) gtag("event", "page_view");
};

export const saveConsent = (choice: ConsentChoice): void => {
  const previous = parseConsent(readConsentRaw());
  const stored: StoredConsent = { ...choice, version: CONSENT_VERSION, savedAt: Date.now() };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(stored));
  } catch {}
  applyToGtag(choice, previous);
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
};

export const subscribeToConsent = (onChange: () => void): (() => void) => {
  window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

export const openCookieSettings = (): void => {
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
};

export const buildConsentScript = (): string => `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500,
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', true);
  (function () {
    try {
      var stored = JSON.parse(localStorage.getItem(${JSON.stringify(CONSENT_STORAGE_KEY)}) || 'null');
      var fresh = stored && stored.version === ${CONSENT_VERSION} &&
        Date.now() - stored.savedAt < ${CONSENT_MAX_AGE_DAYS * DAY_MS};
      if (!fresh) return;
      var analytics = stored.analytics === true ? 'granted' : 'denied';
      var marketing = stored.marketing === true ? 'granted' : 'denied';
      gtag('consent', 'update', {
        analytics_storage: analytics,
        ad_storage: marketing,
        ad_user_data: marketing,
        ad_personalization: marketing,
      });
    } catch (error) {}
  })();
`;
