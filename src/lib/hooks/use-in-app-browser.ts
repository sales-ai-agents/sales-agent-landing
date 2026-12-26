import { useSyncExternalStore } from "react";

const IN_APP_BROWSER = /FBAN|FBAV|Instagram|Barcelona|BytedanceWebview|musical_ly|TikTok|Line\//i;

const subscribe = (): (() => void) => () => {};

const isInAppBrowser = (): boolean => IN_APP_BROWSER.test(navigator.userAgent);

/** Google refuses to sign in inside the browsers of Instagram, Threads, Facebook and TikTok. */
export const useIsInAppBrowser = (): boolean =>
  useSyncExternalStore(subscribe, isInAppBrowser, () => false);
