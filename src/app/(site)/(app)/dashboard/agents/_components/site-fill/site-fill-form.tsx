"use client";

import type { KeyboardEvent } from "react";
import { Globe } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button, InputGroup, InputGroupAddon, InputGroupInput, Label } from "@/components/ui";
import { useErrorMessages } from "@/lib/hooks";
import { useFillFromSite } from "@dashboard/hooks";
import type { FillFromSiteResponse } from "@dashboard/types";
import { SiteFillProgress } from "./site-fill-progress";

const SITE_URL_ID = "site-url";

interface SiteFillFormProps {
  templateId: string;
  url: string;
  onUrlChange: (url: string) => void;
  onFilled: (result: FillFromSiteResponse) => void;
}

export const SiteFillForm = ({ templateId, url, onUrlChange, onFilled }: SiteFillFormProps) => {
  const t = useTranslations("templateFields.site");
  const errorMessages = useErrorMessages();
  const fill = useFillFromSite();

  const submit = (): void => {
    if (!url.trim()) {
      document.getElementById(SITE_URL_ID)?.focus();
      return;
    }
    fill.mutate({ url: url.trim(), template_id: templateId }, { onSuccess: onFilled });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    submit();
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={SITE_URL_ID}>{t("label")}</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <InputGroup className="h-11 sm:flex-1">
          <InputGroupAddon>
            <Globe aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            id={SITE_URL_ID}
            type="url"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            placeholder={t("placeholder")}
            value={url}
            disabled={fill.isPending}
            aria-invalid={fill.isError}
            onChange={(event) => onUrlChange(event.target.value)}
            onKeyDown={handleKeyDown}
          />
        </InputGroup>
        <Button
          type="button"
          size="lg"
          className="sm:h-11"
          disabled={fill.isPending}
          onClick={submit}
        >
          {t("submit")}
        </Button>
      </div>
      {fill.isPending && <SiteFillProgress />}
      {fill.isError && (
        <p className="text-destructive text-sm" role="alert">
          {errorMessages.fromError(fill.error, "siteFill")}
        </p>
      )}
      {fill.isIdle && <p className="text-muted-foreground text-xs">{t("hint")}</p>}
    </div>
  );
};
