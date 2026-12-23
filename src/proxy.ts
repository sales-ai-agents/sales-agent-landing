import { NextResponse, userAgent } from "next/server";
import type { NextRequest } from "next/server";

import { BLOG_BASE_PATH, localizedPath } from "@/lib/i18n/paths";
import { DEFAULT_LOCALE, LOCALE_COOKIE } from "@/lib/i18n/config";
import { negotiateLocale, readLocaleSignals } from "@/lib/i18n/negotiation";

const PROTECTED_ROUTES = ["/dashboard"];
const AUTH_ROUTES = ["/sign-in", "/sign-up", "/forgot-password"];
const SESSION_COOKIE = "cs_session";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "[::1]"]);
const BILLING_RETURN_ROUTE = "/dashboard/billing/success";
const SEE_OTHER = 303;
const TEMPORARY_REDIRECT = 307;
const PAGE_METHODS = new Set(["GET", "HEAD"]);
const FILE_EXTENSION_PATTERN = /\.[a-z0-9]+$/i;

const matchesRoute = (pathname: string, route: string): boolean =>
  pathname === route || pathname.startsWith(route + "/");

const isDefaultLocaleLandingPath = (pathname: string): boolean =>
  (pathname === "/" || matchesRoute(pathname, BLOG_BASE_PATH)) &&
  !FILE_EXTENSION_PATTERN.test(pathname);

const shouldNegotiateLandingLocale = (request: NextRequest): boolean =>
  PAGE_METHODS.has(request.method) &&
  isDefaultLocaleLandingPath(request.nextUrl.pathname) &&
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

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (request.method === "POST" && pathname === BILLING_RETURN_ROUTE) {
    return NextResponse.redirect(request.nextUrl, SEE_OTHER);
  }

  const localeRedirect = redirectToPreferredLocale(request);
  if (localeRedirect) return localeRedirect;

  const hasSession = request.cookies.has(SESSION_COOKIE);

  const isProtectedRoute =
    pathname !== BILLING_RETURN_ROUTE &&
    PROTECTED_ROUTES.some((route) => matchesRoute(pathname, route));

  const isAuthRoute = AUTH_ROUTES.some((route) => matchesRoute(pathname, route));

  // API6 uses bearer tokens on localhost and preview deployments, where the
  // Secure production cookie may be unavailable. DashboardShell verifies those sessions.
  const usesClientBearerAuth =
    LOCAL_HOSTS.has(request.nextUrl.hostname) || process.env.VERCEL_ENV === "preview";

  if (isProtectedRoute && !hasSession && !usesClientBearerAuth) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (isAuthRoute && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|opengraph-image|twitter-image|image/|audio/).*)",
  ],
};
