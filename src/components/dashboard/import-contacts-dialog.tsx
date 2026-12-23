"use client";

import { useCallback, useState } from "react";
import { FileSpreadsheet, FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui";
import {
  useGoogleSheetsAuthUrl,
  useImportGoogleSheets,
  useIntegrations,
  useUploadContacts,
} from "@dashboard/hooks";
import { useApiErrorToast, useErrorMessages } from "@/lib/hooks";
import {
  clearGoogleSheetsOAuthState,
  generateAndSaveGoogleSheetsOAuthState,
} from "@/lib/google-sheets-oauth";

import { ColumnMapping } from "./import/column-mapping";
import { ConsentFields } from "./import/consent-fields";
import { FileUploadPanel } from "./import/file-upload-panel";
import { useFileImport } from "./import/use-file-import";
import {
  GoogleSheetsImportPanel,
  type SheetsImportSelection,
} from "./import/google-sheets-import-panel";

type ImportSource = "file" | "google_sheets";

const GOOGLE_SHEETS_INTEGRATION_ID = "google_sheets";

interface ImportContactsDialogProps {
  onClose: () => void;
}

export const ImportContactsDialog = ({ onClose }: ImportContactsDialogProps) => {
  const t = useTranslations("contactImport.importDialog");
  const tActions = useTranslations("common.actions");
  const showApiError = useApiErrorToast();
  const errorMessages = useErrorMessages();
  const [source, setSource] = useState<ImportSource>("file");
  const fileImport = useFileImport();
  const [isConsentGranted, setIsConsentGranted] = useState(false);
  const [consentSource, setConsentSource] = useState("");
  const [sheetsSelection, setSheetsSelection] = useState<SheetsImportSelection | null>(null);

  const { data: integrations } = useIntegrations();
  const uploadContacts = useUploadContacts();
  const importSheets = useImportGoogleSheets();
  const getAuthUrl = useGoogleSheetsAuthUrl();

  const googleSheets = integrations?.available.find(
    (item) => item.id === GOOGLE_SHEETS_INTEGRATION_ID
  );

  const handleConnectGoogleSheets = useCallback((): void => {
    let state: string;
    try {
      state = generateAndSaveGoogleSheetsOAuthState();
    } catch (error) {
      showApiError(error, "googleSheetsOAuth");
      return;
    }

    getAuthUrl.mutate(state, {
      onSuccess: ({ url }) => window.location.assign(url),
      onError: (error) => {
        clearGoogleSheetsOAuthState();
        toast.error(errorMessages.fromError(error, "googleSheets"));
      },
    });
  }, [getAuthUrl, showApiError, errorMessages]);

  const trimmedConsentSource = consentSource.trim();
  const consentPayloadSource = isConsentGranted ? trimmedConsentSource : undefined;
  const isConsentValid = !isConsentGranted || trimmedConsentSource !== "";

  const handleUploadFile = (): void => {
    const { file, preview, phoneColumn, nameColumn, baseTitle } = fileImport;
    if (!file || !preview) return;

    uploadContacts.mutate(
      {
        file,
        phoneColumn,
        nameColumn,
        emailColumn: preview.guess.email,
        baseTitle,
        consentSource: consentPayloadSource,
      },
      {
        onSuccess: (data) => {
          toast.success(t("fileImported", { added: data.added, duplicates: data.duplicates }));
          onClose();
        },
        onError: (error) => showApiError(error, "contactsImport"),
      }
    );
  };

  const handleImportSheets = (): void => {
    if (!sheetsSelection) return;
    importSheets.mutate(
      {
        spreadsheet_id: sheetsSelection.spreadsheetId,
        sheet: sheetsSelection.sheet || undefined,
        phone_column: sheetsSelection.phoneColumn,
        name_column: sheetsSelection.nameColumn >= 0 ? sheetsSelection.nameColumn : undefined,
        base_title: sheetsSelection.spreadsheetName,
        ...(consentPayloadSource && {
          consent: "granted" as const,
          consent_source: consentPayloadSource,
        }),
      },
      {
        onSuccess: (data) => {
          toast.success(
            t("sheetsImported", {
              added: data.added,
              duplicates: data.duplicates,
              invalid: data.invalid,
            })
          );
          onClose();
        },
        onError: (error) => showApiError(error, "googleSheets"),
      }
    );
  };

  const isFileSource = source === "file";
  const isPending = uploadContacts.isPending || importSheets.isPending || fileImport.isPreviewing;
  const hasSelection = isFileSource ? fileImport.isReady : Boolean(sheetsSelection);
  const canImport = hasSelection && isConsentValid;

  const handleImport = (): void => {
    if (isFileSource) {
      handleUploadFile();
      return;
    }
    handleImportSheets();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        <Tabs
          value={source}
          onValueChange={(value) => setSource(value as ImportSource)}
          className="gap-6"
        >
          <TabsList className="flex h-auto w-full justify-between gap-4 bg-transparent p-0">
            <TabsTrigger
              value="file"
              className="border-border data-active:border-primary data-active:bg-primary/5 h-12 border"
            >
              <FileText className="h-4 w-4" />
              CSV / XLSX
            </TabsTrigger>
            <TabsTrigger
              value="google_sheets"
              className="border-border data-active:border-primary data-active:bg-primary/5 h-12 border"
            >
              <FileSpreadsheet className="text-success h-4 w-4" />
              Google Sheets
            </TabsTrigger>
          </TabsList>

          <TabsContent value="file">
            <div className="space-y-4">
              <FileUploadPanel file={fileImport.file} onFileChange={fileImport.selectFile} />
              {fileImport.isPreviewing && (
                <p className="text-muted-foreground text-sm">{t("readingFile")}</p>
              )}
              {fileImport.preview && (
                <ColumnMapping
                  header={fileImport.preview.header}
                  phoneColumn={fileImport.phoneColumn}
                  nameColumn={fileImport.nameColumn}
                  onPhoneColumnChange={fileImport.setPhoneColumn}
                  onNameColumnChange={fileImport.setNameColumn}
                />
              )}
            </div>
          </TabsContent>

          <TabsContent value="google_sheets">
            <GoogleSheetsImportPanel
              integration={googleSheets}
              onConnect={handleConnectGoogleSheets}
              isConnecting={getAuthUrl.isPending}
              onSelectionChange={setSheetsSelection}
            />
          </TabsContent>
        </Tabs>

        <ConsentFields
          isGranted={isConsentGranted}
          source={consentSource}
          onGrantedChange={setIsConsentGranted}
          onSourceChange={setConsentSource}
        />

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            {tActions("cancel")}
          </Button>
          <Button onClick={handleImport} disabled={!canImport || isPending}>
            {isPending ? t("importing") : t("import")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
