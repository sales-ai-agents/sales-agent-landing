"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { PageError, PageLoading } from "@/components/dashboard";
import { buttonVariants } from "@/components/ui";
import { getFieldInputId } from "../../_lib/template-draft";
import { CallStep } from "./call-step";
import { DetailsStep } from "./details-step";
import { SourceStep } from "./source-step";
import { useQuickStart } from "./use-quick-start";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const moveTo = (element: HTMLElement | null): void => {
  const isReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  element?.focus({ preventScroll: true });
  element?.scrollIntoView({ behavior: isReduced ? "auto" : "smooth", block: "start" });
};

export const QuickStart = () => {
  const t = useTranslations("quickStart");
  const quickStart = useQuickStart();
  const { isLoading, error, template, data, missing, instructions, instructionsMax } = quickStart;
  const [showRequired, setShowRequired] = useState(false);
  const detailsRef = useRef<HTMLDivElement>(null);
  const shouldScrollRef = useRef(false);

  useEffect(() => {
    if (!data.draft || !shouldScrollRef.current) return;
    shouldScrollRef.current = false;
    moveTo(detailsRef.current);
  }, [data.draft]);

  if (error) return <PageError error={error} onRetry={quickStart.retry} />;
  if (isLoading) return <PageLoading />;

  const checkFields = (): boolean => {
    if (missing.length > 0) {
      setShowRequired(true);
      document.getElementById(getFieldInputId(missing[0].id))?.focus();
      return false;
    }
    if (instructions.length <= instructionsMax) return true;
    toast.error(t("details.tooLong", { length: instructions.length, max: instructionsMax }));
    return false;
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      {template && (
        <SourceStep
          quickStart={quickStart}
          template={template}
          onFilled={() => {
            shouldScrollRef.current = true;
          }}
        />
      )}
      {template && data.draft && (
        <div
          ref={detailsRef}
          tabIndex={-1}
          className="flex scroll-mt-4 flex-col gap-4 outline-none"
        >
          <DetailsStep quickStart={quickStart} draft={data.draft} showRequired={showRequired} />
          <CallStep quickStart={quickStart} template={template} checkFields={checkFields} />
        </div>
      )}
      <Link
        href="/dashboard/agents/create"
        className={buttonVariants({ variant: "link", className: "self-center" })}
      >
        {t("wizard")}
        <ArrowRight aria-hidden="true" />
      </Link>
    </div>
  );
};
