"use client";

import { ExternalLink, FileSpreadsheet, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button, Card } from "@/components/ui";
import {
  clearGoogleSheetsOAuthState,
  generateAndSaveGoogleSheetsOAuthState,
} from "@/lib/google-sheets-oauth";
import { useApiErrorToast } from "@/lib/hooks";
import { useGoogleSheetsAuthUrl, useDisconnectGoogleSheets } from "@dashboard/hooks";

interface GoogleSheetsCardProps {
  connected: boolean;
  email?: string;
  ready: boolean;
  status?: string;
  error?: string;
  spreadsheet_url?: string;
}

type SyncErrorKey = "tokenRevoked" | "spreadsheetGone" | "connectionLost";

const SYNC_ERROR_KEYS: Partial<Record<string, SyncErrorKey>> = {
  token_revoked: "tokenRevoked",
  spreadsheet_gone: "spreadsheetGone",
};

const GOOGLE_SHEETS_NAME = "Google Sheets";
const DRIVE_FILE_SCOPE = "drive.file";

export const GoogleSheetsCard = ({
  connected,
  email,
  ready,
  status,
  error,
  spreadsheet_url,
}: GoogleSheetsCardProps) => {
  const t = useTranslations("integrations.googleSheets");
  const tShared = useTranslations("integrations.shared");
  const tActions = useTranslations("common.actions");
  const tStatus = useTranslations("common.status");
  const showApiError = useApiErrorToast();
  const getAuthUrl = useGoogleSheetsAuthUrl();
  const disconnectGoogleSheets = useDisconnectGoogleSheets();

  const isError = status === "error" || Boolean(error);
  const syncErrorKey: SyncErrorKey =
    (error ? SYNC_ERROR_KEYS[error] : undefined) ?? "connectionLost";

  const handleConnect = (): void => {
    let state: string;
    try {
      state = generateAndSaveGoogleSheetsOAuthState();
    } catch (err) {
      showApiError(err, "googleSheetsOAuth");
      return;
    }

    getAuthUrl.mutate(state, {
      onSuccess: ({ url }) => {
        window.location.assign(url);
      },
      onError: (err) => {
        clearGoogleSheetsOAuthState();
        showApiError(err, "googleSheets");
      },
    });
  };

  const handleDisconnect = (): void => {
    disconnectGoogleSheets.mutate(undefined, {
      onSuccess: () => {
        toast.success(tShared("disconnectedToast", { name: GOOGLE_SHEETS_NAME }));
      },
      onError: (err) => showApiError(err, "googleSheets"),
    });
  };

  return (
    <Card className="p-6">
      <div className="flex items-start gap-4">
        <div className="bg-success/15 flex h-16 w-16 shrink-0 items-center justify-center rounded-full">
          <FileSpreadsheet className="text-success h-8 w-8" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{GOOGLE_SHEETS_NAME}</p>
          {isError ? (
            <>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="bg-destructive h-1.5 w-1.5 rounded-full" />
                <span className="text-destructive text-xs font-medium">{t("syncError.title")}</span>
              </div>
              <p className="text-muted-foreground mt-1 text-xs">{t(`syncError.${syncErrorKey}`)}</p>
            </>
          ) : connected ? (
            <>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="bg-success h-1.5 w-1.5 rounded-full" />
                <span className="text-muted-foreground text-xs">
                  {email ? tShared("connectedAs") : tStatus("connected")}
                </span>
              </div>
              {email && <p className="mt-0.5 truncate text-xs font-medium">{email}</p>}
            </>
          ) : (
            <>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="bg-muted-foreground h-1.5 w-1.5 rounded-full" />
                <span className="text-muted-foreground text-xs">{tStatus("notConnected")}</span>
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                {t.rich("scopeNote", {
                  scope: DRIVE_FILE_SCOPE,
                  code: (chunks) => <span className="font-mono text-[11px]">{chunks}</span>,
                })}
              </p>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        {connected && !isError && spreadsheet_url ? (
          <a
            href={spreadsheet_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
          >
            {t("openSpreadsheet")}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          {isError ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDisconnect}
                disabled={disconnectGoogleSheets.isPending}
                aria-busy={disconnectGoogleSheets.isPending}
              >
                {disconnectGoogleSheets.isPending && (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                )}
                {tActions("disconnect")}
              </Button>
              <Button
                size="sm"
                onClick={handleConnect}
                disabled={!ready || getAuthUrl.isPending}
                aria-busy={getAuthUrl.isPending}
              >
                {getAuthUrl.isPending && (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                )}
                {tShared("reconnect")}
              </Button>
            </>
          ) : connected ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDisconnect}
              disabled={disconnectGoogleSheets.isPending}
              aria-busy={disconnectGoogleSheets.isPending}
            >
              {disconnectGoogleSheets.isPending && (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              )}
              {tActions("disconnect")}
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="text-primary border-primary/40 w-full"
              disabled={!ready || getAuthUrl.isPending}
              aria-busy={getAuthUrl.isPending}
              onClick={handleConnect}
            >
              {getAuthUrl.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              {ready ? tActions("connect") : tStatus("comingSoon")}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};
