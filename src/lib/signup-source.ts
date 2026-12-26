import { parseConsent, readConsentRaw } from "@/lib/cookie-consent";

const STORAGE_KEY = "c4u_signup_source";
const UTM_MAX_LENGTH = { source: 80, medium: 80, campaign: 120, content: 120 } as const;
const UTM_KEYS = Object.keys(UTM_MAX_LENGTH) as readonly UtmKey[];
const REFERRER_MAX_LENGTH = 300;
const GOOGLE_ADS_UTM: SignupUtm = { source: "google", medium: "cpc" };
/** OAuth providers send people back here, so the referrer is the provider, not the ad. */
const OAUTH_RETURN_PATH = "/auth/";

type UtmKey = keyof typeof UTM_MAX_LENGTH;
type SignupUtm = Partial<Record<UtmKey, string>>;

interface SignupSource {
  readonly utm?: SignupUtm;
  readonly referrer?: string;
}

const hasMarketingConsent = (): boolean => Boolean(parseConsent(readConsentRaw())?.marketing);

const readUtm = (search: string): SignupUtm | undefined => {
  const params = new URLSearchParams(search);
  const entries = UTM_KEYS.flatMap((key) => {
    const value = params.get(`utm_${key}`)?.trim();
    return value ? [[key, value.slice(0, UTM_MAX_LENGTH[key])] as const] : [];
  });
  if (entries.length > 0) return Object.fromEntries(entries);
  return params.has("gclid") ? GOOGLE_ADS_UTM : undefined;
};

const readReferrer = (): string | undefined => {
  if (!document.referrer) return undefined;
  const { host } = new URL(document.referrer);
  return host === window.location.host
    ? undefined
    : document.referrer.slice(0, REFERRER_MAX_LENGTH);
};

const readCurrent = (): SignupSource => {
  const utm = readUtm(window.location.search);
  const referrer = readReferrer();
  return { ...(utm && { utm }), ...(referrer && { referrer }) };
};

const isEmpty = (source: SignupSource): boolean => !source.utm && !source.referrer;

const readStored = (): SignupSource | null => {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SignupSource) : null;
  } catch {
    return null;
  }
};

const writeStored = (source: SignupSource | null): void => {
  try {
    if (source) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(source));
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable when the browser blocks site data.
  }
};

/** First visit wins. Nothing is kept without consent to advertising cookies. */
export const captureSignupSource = (): void => {
  if (!hasMarketingConsent()) {
    writeStored(null);
    return;
  }
  if (window.location.pathname.startsWith(OAUTH_RETURN_PATH) || readStored()) return;
  const current = readCurrent();
  if (!isEmpty(current)) writeStored(current);
};

export const readSignupSource = (): SignupSource =>
  hasMarketingConsent() ? (readStored() ?? {}) : {};
