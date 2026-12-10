"use client";

import { openCookieSettings } from "@/lib/cookie-consent";

interface CookieSettingsButtonProps {
  label: string;
  className?: string;
}

export function CookieSettingsButton({ label, className }: CookieSettingsButtonProps) {
  if (!process.env.NEXT_PUBLIC_GA_ID) return null;

  return (
    <button type="button" className={className} onClick={openCookieSettings}>
      {label}
    </button>
  );
}
