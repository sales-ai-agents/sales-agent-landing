import { NextResponse, userAgent } from "next/server";
import type { NextRequest } from "next/server";

import { EMBEDDED_POST_SLUGS } from "@/content/blog/slugs";
import { BLOG_BASE_PATH, CLAUDE_PAGE_SLUG, localizedPath } from "@/lib/i18n/paths";
import {
  DEFAULT_LOCALE,
  isAppLocale,
  isLocale,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE_SECONDS,
} from "@/lib/i18n/config";
import { negotiateLocale, readLocaleSignals } from "@/lib/i18n/negotiation";
import { DASHBOARD_HOME_ROUTE, DASHBOARD_ROUTE } from "@/lib/routes";

const AUTH_ROUTES = ["/sign-in", "/sign-up", "/forgot-password"];
const SESSION_COOKIE = "cs_session";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "[::1]"]);
const BILLING_RETURN_ROUTE = "/dashboard/billing/success";
const SEE_OTHER = 303;
const TEMPORARY_REDIRECT = 307;
const PAGE_METHODS = new Set(["GET", "HEAD"]);
const SECURE_PROTOCOL = "https:";

/** Only these exist in every locale; posts from the blog API are Ukrainian only. */
const TRANSLATED_LANDING_PATHS: ReadonlySet<string> = new Set([
  "/",
  BLOG_BASE_PATH,
  ...[...Object.values(EMBEDDED_POST_SLUGS), CLAUDE_PAGE_SLUG].map(
    (slug) => `${BLOG_BASE_PATH}/${slug}`
  ),
]);

const matchesRoute = (pathname: string, route: string): boolean =>
  pathname === route || pathname.startsWith(route + "/");

const shouldNegotiateLandingLocale = (request: NextRequest): boolean =>
  PAGE_METHODS.has(request.method) &&
  TRANSLATED_LANDING_PATHS.has(request.nextUrl.pathname) &&
  !userAgent(request).isBot;

const redirectToPreferredLocale = (request: NextRequest): NextResponse | null => {
  if (!shouldNegotiateLandingLocale(request)) return null;

  const signals = readLocaleSignals(request.headers, request.cookies.get(LOCALE_COOKIE)?.value);
  const locale = negotiateLocale(signals);
  if (locale === DEFAULT_LOCALE) return null;

  const url = request.nextUrl.clone();
  url.pathname = localizedPath(locale, request.nextUrl.pathname);
  return NextResponse.redirect(url, TEMPORARY_REDIRECT);
};

/** Auth pages have no locale prefix: `/en/sign-up` opens `/sign-up` in English. */
const redirectLocalizedAuthRoute = (request: NextRequest): NextResponse | null => {
  const [, prefix = "", ...rest] = request.nextUrl.pathname.split("/");
  const route = `/${rest.join("/")}`;
  if (!isLocale(prefix) || prefix === DEFAULT_LOCALE || !AUTH_ROUTES.includes(route)) return null;

  const url = request.nextUrl.clone();
  url.pathname = route;
  const response = NextResponse.redirect(url, TEMPORARY_REDIRECT);
  if (isAppLocale(prefix)) {
    response.cookies.set(LOCALE_COOKIE, prefix, {
      path: "/",
      maxAge: LOCALE_COOKIE_MAX_AGE_SECONDS,
      sameSite: "lax",
      secure: request.nextUrl.protocol === SECURE_PROTOCOL,
    });
  }
  return response;
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (request.method === "POST" && pathname === BILLING_RETURN_ROUTE) {
    return NextResponse.redirect(request.nextUrl, SEE_OTHER);
  }

  const localeRedirect = redirectToPreferredLocale(request) ?? redirectLocalizedAuthRoute(request);
  if (localeRedirect) return localeRedirect;

  const hasSession = request.cookies.has(SESSION_COOKIE);

  const isProtectedRoute =
    pathname !== BILLING_RETURN_ROUTE && matchesRoute(pathname, DASHBOARD_ROUTE);

  const isAuthRoute = AUTH_ROUTES.some((route) => matchesRoute(pathname, route));

  // API6 uses bearer tokens on localhost and preview deployments, where the
  // Secure production cookie may be unavailable. DashboardShell verifies those sessions.
  const usesClientBearerAuth =
    LOCAL_HOSTS.has(request.nextUrl.hostname) || process.env.VERCEL_ENV === "preview";

  if (isProtectedRoute && !hasSession && !usesClientBearerAuth) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (isAuthRoute && hasSession) {
    return NextResponse.redirect(new URL(DASHBOARD_HOME_ROUTE, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|opengraph-image|twitter-image|image/|audio/).*)",
  ],
};
