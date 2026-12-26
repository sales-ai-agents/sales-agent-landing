"use client";

import { CheckCircle2, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

interface SiteFactsProps {
  facts: readonly string[];
}

export const SiteFacts = ({ facts }: SiteFactsProps) => {
  const t = useTranslations("templateFields.site");

  return (
    <details className="group bg-success/10 rounded-2xl px-4 py-3" open>
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
        <CheckCircle2 className="text-success size-5 shrink-0" aria-hidden="true" />
        {t("found", { count: facts.length })}
        <ChevronDown
          className="text-muted-foreground ml-auto size-4 transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto pl-7 text-sm">
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </details>
  );
};
