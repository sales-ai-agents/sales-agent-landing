"use client";

import { useState } from "react";
import { KeyRound, Trash2, Copy, Check, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { useApiKeys, useCreateApiKey, useDeleteApiKey } from "@dashboard/hooks";
import { useApiErrorToast, useFormatters } from "@/lib/hooks";

export const ApiKeysSection = () => {
  const t = useTranslations("integrations.apiKeys");
  const tActions = useTranslations("common.actions");
  const tStatus = useTranslations("common.status");
  const tFields = useTranslations("common.fields");
  const format = useFormatters();
  const showApiError = useApiErrorToast();
  const { data: keys = [] } = useApiKeys();
  const createKey = useCreateApiKey();
  const deleteKey = useDeleteApiKey();

  const [showDialog, setShowDialog] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCreate = () => {
    createKey.mutate(
      { name: newKeyName || undefined },
      {
        onSuccess: (res) => {
          setCreatedKey(res.key);
          setNewKeyName("");
        },
        onError: (err) => showApiError(err),
      }
    );
  };

  const handleCopy = () => {
    if (!createdKey) return;
    navigator.clipboard.writeText(createdKey).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleClose = () => {
    setShowDialog(false);
    setCreatedKey(null);
    setNewKeyName("");
    setCopied(false);
  };

  const handleDelete = (id: number) => {
    deleteKey.mutate(id, {
      onSuccess: () => toast.success(t("deleted")),
      onError: (err) => showApiError(err),
    });
  };

  if (!showKeys) {
    return (
      <Card className="flex flex-row flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-4">
          <div className="bg-primary/10 flex size-14 shrink-0 items-center justify-center rounded-full">
            <KeyRound className="text-primary h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <p className="font-heading text-lg">{t("title")}</p>
            <p className="text-muted-foreground mt-0.5 max-w-md text-sm">{t("teaser")}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowKeys(true)}>
          {t("open")}
        </Button>
      </Card>
    );
  }

  return (
    <>
      <Card className="gap-0 overflow-hidden p-0">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b">
          <div className="flex flex-col gap-1">
            <CardTitle>{t("title")}</CardTitle>
            <p className="text-muted-foreground text-sm">{t("description")}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowKeys(false)}>
              {t("collapse")}
            </Button>
            <Button size="sm" onClick={() => setShowDialog(true)}>
              {t("newKey")}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {keys.length === 0 ? (
            <p className="text-muted-foreground p-6 text-center text-sm">{t("empty")}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-2">{tFields("title")}</TableHead>
                  <TableHead className="px-2">{t("columns.prefix")}</TableHead>
                  <TableHead className="px-2">{t("columns.created")}</TableHead>
                  <TableHead className="px-2">{t("columns.lastUsed")}</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {keys.map((k) => (
                  <TableRow key={k.id}>
                    <TableCell className="px-2 py-2.5 font-medium">{k.name || "—"}</TableCell>
                    <TableCell className="text-muted-foreground px-2 py-2.5">
                      <Badge variant="secondary" className="font-mono text-xs">
                        {k.prefix}…
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground px-2 py-2.5">
                      {format.dateShort(k.created_at)}
                    </TableCell>
                    <TableCell className="text-muted-foreground px-2 py-2.5">
                      {k.last_used_at ? format.dateShort(k.last_used_at) : "—"}
                    </TableCell>
                    <TableCell className="px-2 py-2.5">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => handleDelete(k.id)}
                        aria-label={t("deleteKey")}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={handleClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("createDialog.title")}</DialogTitle>
          </DialogHeader>

          {createdKey ? (
            <div className="space-y-3 py-2">
              <Alert variant="warning">
                <TriangleAlert aria-hidden="true" />
                <AlertDescription>{t("createDialog.saveWarning")}</AlertDescription>
              </Alert>
              <Label>{t("createDialog.yourKey")}</Label>
              <div className="flex gap-2">
                <Input value={createdKey} readOnly className="font-mono text-xs" />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  aria-label={t("createDialog.copyKey")}
                >
                  {copied ? (
                    <Check className="text-success h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 py-2">
              <Label htmlFor="key-name">{t("createDialog.nameLabel")}</Label>
              <Input
                id="key-name"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder={t("createDialog.namePlaceholder")}
              />
            </div>
          )}

          <DialogFooter>
            {createdKey ? (
              <Button onClick={handleClose}>{tActions("done")}</Button>
            ) : (
              <>
                <Button variant="outline" onClick={handleClose}>
                  {tActions("cancel")}
                </Button>
                <Button onClick={handleCreate} disabled={createKey.isPending}>
                  {createKey.isPending ? tStatus("creating") : tActions("create")}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
