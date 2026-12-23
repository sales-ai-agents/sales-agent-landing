import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

const COPIED_RESET_MS = 1400;

export const useCopyToClipboard = () => {
  const t = useTranslations("integrations.shared");
  const [copied, setCopied] = useState(false);

  const copy = useCallback(
    async (value: string): Promise<void> => {
      try {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), COPIED_RESET_MS);
      } catch {
        toast.error(t("copyFailed"));
      }
    },
    [t]
  );

  return { copied, copy };
};
