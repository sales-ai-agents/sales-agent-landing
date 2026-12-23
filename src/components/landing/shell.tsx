import type { ReactNode } from "react";
import { BackToTop } from "@/components/landing/back-to-top";
import { ClickTracker } from "@/components/landing/click-tracker";
import { LANDING_FONT_CLASSES } from "@/components/landing/fonts";
import { FormDialogProvider } from "@/components/landing/form-dialog-provider";
import { ServerHtmlOnly } from "@/components/server-html-only";
import "@/components/landing/calls4u.css";

const ANIMATION_BOOT_SCRIPT = `(function(){var r=document.currentScript&&document.currentScript.parentElement;if(!r||matchMedia('(prefers-reduced-motion: reduce)').matches)return;r.setAttribute('data-anim','');setTimeout(function(){if(!r.hasAttribute('data-anim-ready'))r.removeAttribute('data-anim')},4000)})();`;

interface LandingShellProps {
  animated?: boolean;
  children: ReactNode;
}

export function LandingShell({ animated = false, children }: LandingShellProps) {
  return (
    <div className={`${LANDING_FONT_CLASSES} c4u`} suppressHydrationWarning>
      {animated ? (
        <ServerHtmlOnly>
          <script dangerouslySetInnerHTML={{ __html: ANIMATION_BOOT_SCRIPT }} />
        </ServerHtmlOnly>
      ) : null}
      <FormDialogProvider>
        {children}
        <BackToTop />
        <ClickTracker />
      </FormDialogProvider>
    </div>
  );
}
