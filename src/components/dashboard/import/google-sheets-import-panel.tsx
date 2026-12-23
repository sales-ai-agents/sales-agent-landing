"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, FileSpreadsheet, Info, Loader2, Table2 } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  Button,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { useGooglePicker, useGoogleSheetsPreview } from "@dashboard/hooks";
import type { AvailableIntegration } from "@dashboard/types";
import { isGooglePickerConfigured, type PickedSpreadsheet } from "@/lib/google-picker";
import { ApiError } from "@/lib/api-client";
import { useApiErrorToast, useErrorMessages } from "@/lib/hooks";

import { ColumnMapping } from "./column-mapping";

const NO_COLUMN = -1;

export interface SheetsImportSelection {
  spreadsheetId: string;
  spreadsheetName: string;
  sheet: string;
  phoneColumn: number;
  nameColumn: number;
}

interface GoogleSheetsImportPanelProps {
  integration: AvailableIntegration | undefined;
  onConnect: () => void;
  isConnecting: boolean;
  onSelectionChange: (selection: SheetsImportSelection | null) => void;
}

export const GoogleSheetsImportPanel = ({
  integration,
  onConnect,
  isConnecting,
  onSelectionChange,
}: GoogleSheetsImportPanelProps) => {
  const t = useTranslations("contactImport.googleSheets");
  const tStatus = useTranslations("common.status");
  const showApiError = useApiErrorToast();
  const errorMessages = useErrorMessages();
  const { pick, isOpening } = useGooglePicker();
  const [spreadsheet, setSpreadsheet] = useState<PickedSpreadsheet | null>(null);
  const [sheet, setSheet] = useState<string>("");
  const [phoneOverride, setPhoneOverride] = useState<number | null>(null);
  const [nameOverride, setNameOverride] = useState<number | null>(null);

  const preview = useGoogleSheetsPreview(spreadsheet?.id ?? null, sheet || undefined);

  const connected = Boolean(integration?.connected) && integration?.status !== "error";
  const pickerReady = isGooglePickerConfigured();

  const guess = preview.data?.guess;
  const header = preview.data?.header ?? [];
  const sheetTitles = useMemo(
    () => preview.data?.sheets.map((item) => item.title) ?? [],
    [preview.data]
  );

  const phoneColumn = phoneOverride ?? guess?.phone ?? NO_COLUMN;
  const nameColumn = nameOverride ?? guess?.name ?? NO_COLUMN;

  useEffect(() => {
    if (!spreadsheet || phoneColumn < 0) {
      onSelectionChange(null);
      return;
    }
    onSelectionChange({
      spreadsheetId: spreadsheet.id,
      spreadsheetName: spreadsheet.name,
      sheet,
      phoneColumn,
      nameColumn,
    });
  }, [spreadsheet, sheet, phoneColumn, nameColumn, onSelectionChange]);

  const handleSheetChange = (value: string): void => {
    setSheet(value);
    setPhoneOverride(null);
    setNameOverride(null);
  };

  const handlePickSpreadsheet = async (): Promise<void> => {
    try {
      const picked = await pick();
      if (!picked) return;
      setSpreadsheet(picked);
      setSheet("");
      setPhoneOverride(null);
      setNameOverride(null);
    } catch (error) {
      showApiError(error, "googlePicker");
    }
  };

  if (!connected) {
    return (
      <div className="space-y-4">
        <div className="border-border flex flex-col items-center rounded-lg border-2 border-dashed p-8 text-center">
          <div className="bg-success/15 mb-3 flex h-12 w-12 items-center justify-center rounded-full">
            <Table2 className="text-success h-5 w-5" />
          </div>
          <p className="text-sm font-medium">{t("notConnected.title")}</p>
          <p className="text-muted-foreground mt-1 max-w-2xs text-xs">
            {t("notConnected.description")}
          </p>
          <Button type="button" className="mt-4" onClick={onConnect} disabled={isConnecting}>
            {isConnecting && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            {t("notConnected.connect")}
          </Button>
          <p className="text-muted-foreground mt-4 text-xs">{t("notConnected.popupHint")}</p>
        </div>
        <SecurityNote />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-primary/5 flex items-center justify-between gap-3 rounded-lg p-4">
        <div className="flex min-w-0 items-center gap-3">
          <CheckCircle2 className="text-success h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-medium">{t("connected")}</p>
            {integration?.account_email && (
              <p className="text-muted-foreground truncate text-xs">{integration.account_email}</p>
            )}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={onConnect} disabled={isConnecting}>
          {t("changeAccount")}
        </Button>
      </div>

      <div className="space-y-2">
        <Label>{t("spreadsheet")}</Label>
        <Button
          type="button"
          variant="outline"
          className="w-full justify-start font-normal"
          onClick={handlePickSpreadsheet}
          disabled={!pickerReady || isOpening}
        >
          {isOpening ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <FileSpreadsheet className="text-success mr-2 h-4 w-4" aria-hidden="true" />
          )}
          <span className="truncate">
            {spreadsheet?.name ?? (pickerReady ? t("pickSpreadsheet") : t("pickerUnavailable"))}
          </span>
        </Button>
        {!pickerReady && (
          <p className="text-muted-foreground text-xs">{t("pickerUnavailableHint")}</p>
        )}
      </div>

      {spreadsheet && (
        <div className="space-y-2">
          <Label htmlFor="sheet-select">{t("sheet")}</Label>
          <Select
            value={sheet || undefined}
            onValueChange={(value) => handleSheetChange(value ?? "")}
            disabled={preview.isLoading || sheetTitles.length === 0}
          >
            <SelectTrigger id="sheet-select" className="w-full">
              <SelectValue placeholder={preview.isLoading ? tStatus("loading") : t("firstSheet")} />
            </SelectTrigger>
            <SelectContent>
              {sheetTitles.map((title) => (
                <SelectItem key={title} value={title}>
                  {title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {spreadsheet && preview.isError && (
        <p className="text-destructive text-xs">
          {preview.error instanceof ApiError
            ? errorMessages.fromCode(preview.error.code, "googleSheets")
            : t("readFailed")}
        </p>
      )}

      {header.length > 0 && (
        <ColumnMapping
          header={header}
          phoneColumn={phoneColumn}
          nameColumn={nameColumn}
          onPhoneColumnChange={setPhoneOverride}
          onNameColumnChange={setNameOverride}
        />
      )}

      {preview.data && phoneColumn < 0 && (
        <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {t("confirmPhoneColumn")}
        </p>
      )}

      <SecurityNote />
    </div>
  );
};

const SecurityNote = () => {
  const t = useTranslations("contactImport.googleSheets.security");
  return (
    <div className="bg-primary/5 rounded-lg p-4">
      <div className="flex items-center gap-2">
        <Info className="text-primary h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="text-sm font-medium">{t("title")}</p>
      </div>
      <p className="text-muted-foreground mt-2 text-xs">{t("description")}</p>
    </div>
  );
};
