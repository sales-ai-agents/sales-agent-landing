"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

const STAGES = ["open", "read", "compose"] as const;
const STAGE_DURATION_MS = 6000;

export const SiteFillProgress = () => {
  const t = useTranslations("templateFields.site.progress");
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setStage((previous) => Math.min(previous + 1, STAGES.length - 1)),
      STAGE_DURATION_MS
    );
    return () => clearInterval(id);
  }, []);

  return (
    <p className="text-primary flex items-center gap-2 text-sm font-medium" role="status">
      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      {t(STAGES[stage])}
    </p>
  );
};
