"use client";

import React from "react";
import { usePathname } from "next/navigation";

import { AuthLogo } from "@/components/auth/auth-logo";
import { AuthMarketingPanel, type AuthPanelVariant } from "@/components/auth/auth-marketing-panel";

const MARKETING_PANEL_VARIANTS: Record<string, AuthPanelVariant> = {
  "/sign-up": "signUp",
  "/forgot-password": "forgotPassword",
  "/email-confirm": "emailConfirm",
  "/email-confirmed": "verified",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname.startsWith("/auth/")) {
    return <main className="font-body min-h-screen">{children}</main>;
  }

  const variant = MARKETING_PANEL_VARIANTS[pathname] ?? "signIn";

  return (
    <div className="bg-ground flex min-h-screen items-center justify-center p-4 md:p-8">
      <div className="bg-card grid w-full max-w-5xl overflow-hidden rounded-4xl shadow-sm lg:grid-cols-2">
        <AuthMarketingPanel variant={variant} />
        <main className="flex items-center justify-center px-6 py-8 md:px-12 md:py-10">
          {/* Matches the 400 px limit of the Google button, so all fields share its edges. */}
          <div className="w-full max-w-100">
            <AuthLogo className="mb-8 lg:hidden" />
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
