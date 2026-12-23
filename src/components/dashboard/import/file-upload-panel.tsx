"use client";

import { useRef } from "react";
import type { ChangeEvent, DragEvent } from "react";
import { Info, Upload } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui";
import { LOCALE_META, type AppLocale } from "@/lib/i18n/config";

const SUPPORTED_EXTENSIONS = [".csv", ".xlsx"] as const;
const ACCEPTED_FILE_EXTENSIONS = SUPPORTED_EXTENSIONS.join(",");
const BYTES_IN_KILOBYTE = 1024;
const FILE_SIZE_FRACTION_DIGITS = 1;

interface FileUploadPanelProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
}

const isSupportedFile = (file: File): boolean => {
  const name = file.name.toLowerCase();
  return SUPPORTED_EXTENSIONS.some((extension) => name.endsWith(extension));
};

const formatFileSize = (locale: AppLocale, bytes: number): string =>
  new Intl.NumberFormat(LOCALE_META[locale].intl, {
    style: "unit",
    unit: "kilobyte",
    unitDisplay: "short",
    minimumFractionDigits: FILE_SIZE_FRACTION_DIGITS,
    maximumFractionDigits: FILE_SIZE_FRACTION_DIGITS,
  }).format(bytes / BYTES_IN_KILOBYTE);

export const FileUploadPanel = ({ file, onFileChange }: FileUploadPanelProps) => {
  const t = useTranslations("contactImport.fileUpload");
  const locale = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const selected = event.target.files?.[0] ?? null;
    if (selected && !isSupportedFile(selected)) return;
    onFileChange(selected);
  };

  const handleDrop = (event: DragEvent): void => {
    event.preventDefault();
    const dropped = event.dataTransfer.files[0] ?? null;
    if (dropped && isSupportedFile(dropped)) onFileChange(dropped);
  };

  return (
    <div className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        aria-label={t("dropzoneLabel")}
        className="border-border hover:border-primary/50 flex flex-col items-center rounded-lg border-2 border-dashed p-8 text-center transition-colors"
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <div className="bg-primary/10 mb-3 flex h-12 w-12 items-center justify-center rounded-full">
          <Upload className="text-primary h-5 w-5" />
        </div>
        {file ? (
          <>
            <p className="text-sm font-medium">{file.name}</p>
            <p className="text-muted-foreground mt-1 text-xs">
              {formatFileSize(locale, file.size)}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-medium">{t("dropHere")}</p>
            <p className="text-muted-foreground mt-1 text-xs">{t("orClick")}</p>
          </>
        )}
        <Button
          type="button"
          size="lg"
          className="mt-4 w-2xs"
          onClick={(event) => {
            event.stopPropagation();
            inputRef.current?.click();
          }}
        >
          {t("chooseFile")}
        </Button>
        <p className="text-muted-foreground mt-4 text-xs">{t("supportedFormats")}</p>
        <p className="text-muted-foreground text-xs">{t("maxSize")}</p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_FILE_EXTENSIONS}
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      <div className="bg-primary/5 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <Info className="text-primary h-4 w-4 shrink-0" />
          <p className="text-sm font-medium">{t("requirements.title")}</p>
        </div>
        <ul className="text-muted-foreground mt-2 list-disc space-y-1 pl-9 text-xs">
          <li>{t("requirements.columns")}</li>
          <li>{t("requirements.phoneFormats")}</li>
          <li>{t("requirements.header")}</li>
          <li>{t("requirements.maxContacts")}</li>
        </ul>
      </div>
    </div>
  );
};
