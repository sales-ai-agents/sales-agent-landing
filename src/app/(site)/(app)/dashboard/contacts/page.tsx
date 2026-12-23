"use client";

import { useState, useCallback, useMemo } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Download, Plus, Search, Upload, Users } from "lucide-react";
import {
  PageError,
  PageLoading,
  PageHead,
  PageEmpty,
  FilterSelect,
  AddContactDialog,
  ImportContactsDialog,
  ExportContactsDialog,
} from "@/components/dashboard";
import { Button, Card, Input } from "@/components/ui";
import {
  useContactBases,
  useContacts,
  useCreateContact,
  useDeleteContact,
  useUpdateContact,
  useDeleteContactTag,
} from "@dashboard/hooks";
import { useApiErrorToast, useFormatters } from "@/lib/hooks";
import type { ContactFormData } from "@/lib/schemas";
import type { ConsentStatus, Contact } from "@dashboard/types";
import { ContactStats } from "./_components/contact-stats";
import { Table } from "./_components/table";
import { CreateTagDialog } from "./_components/create-tag-dialog";
import { EditTagsDialog } from "./_components/edit-tags-dialog";
import { TagFilterBar } from "./_components/tag-filter-bar";

const NO_BASE = 0;

const ContactsPage = () => {
  const t = useTranslations("contacts");
  const format = useFormatters();
  const showApiError = useApiErrorToast();
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [baseId, setBaseId] = useState(NO_BASE);
  const { data, isLoading, error, refetch } = useContacts({
    tag: activeTag ?? undefined,
    baseId: baseId === NO_BASE ? undefined : baseId,
  });
  const { data: bases = [] } = useContactBases();

  const createContact = useCreateContact();
  const deleteContact = useDeleteContact();
  const updateContact = useUpdateContact();
  const deleteTag = useDeleteContactTag();

  const contacts = useMemo(() => data?.contacts ?? [], [data?.contacts]);
  const serverTags = useMemo(() => data?.tags ?? [], [data?.tags]);
  const contactStats = data?.stats;

  const [globalFilter, setGlobalFilter] = useState("");
  const [draftTags, setDraftTags] = useState<string[]>([]);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showTagDialog, setShowTagDialog] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);

  const persistedTagNames = useMemo(() => serverTags.map(({ tag }) => tag), [serverTags]);
  const pendingDraftTags = useMemo(
    () => draftTags.filter((tag) => !persistedTagNames.includes(tag)),
    [draftTags, persistedTagNames]
  );
  const tagOptions = useMemo(
    () => [...persistedTagNames, ...pendingDraftTags],
    [persistedTagNames, pendingDraftTags]
  );

  const handleAddContact = useCallback(
    (formData: ContactFormData, tags: string[]) => {
      createContact.mutate(tags.length > 0 ? { ...formData, tags } : formData, {
        onSuccess: () => {
          toast.success(t("toasts.contactAdded"));
          setShowAddDialog(false);
        },
        onError: (err) => showApiError(err, "contact"),
      });
    },
    [createContact, showApiError, t]
  );

  const handleDeleteContact = useCallback(
    (id: number) => {
      deleteContact.mutate(id, {
        onSuccess: () => toast.success(t("toasts.contactDeleted")),
        onError: (err) => showApiError(err, "contact"),
      });
    },
    [deleteContact, showApiError, t]
  );

  const handleToggleDoNotCall = useCallback(
    (id: number, current: boolean) => {
      updateContact.mutate(
        { id, do_not_call: !current },
        { onError: (err) => showApiError(err, "contact") }
      );
    },
    [updateContact, showApiError]
  );

  const handleToggleConsent = useCallback(
    (id: number, current: ConsentStatus) => {
      const next: ConsentStatus = current === "granted" ? "" : "granted";
      const toastKey = next === "granted" ? "toasts.consentGranted" : "toasts.consentRevoked";
      updateContact.mutate(
        { id, consent: next },
        {
          onSuccess: () => toast.success(t(toastKey)),
          onError: (err) => showApiError(err, "contact"),
        }
      );
    },
    [updateContact, showApiError, t]
  );

  const handleSaveTags = useCallback(
    (tags: string[]) => {
      if (!editingContact) return;
      updateContact.mutate(
        { id: editingContact.id, tags },
        {
          onSuccess: () => {
            toast.success(t("toasts.tagsUpdated"));
            setEditingContact(null);
          },
          onError: (err) => showApiError(err, "contact"),
        }
      );
    },
    [editingContact, updateContact, showApiError, t]
  );

  const handleCreateTag = useCallback((tag: string) => {
    setDraftTags((current) => (current.includes(tag) ? current : [...current, tag]));
  }, []);

  const handleDeleteTag = useCallback(
    (tag: string) => {
      deleteTag.mutate(tag, {
        onSuccess: () => {
          toast.success(t("toasts.tagDeleted", { tag }));
          if (activeTag === tag) setActiveTag(null);
        },
        onError: (err) => showApiError(err),
      });
    },
    [deleteTag, activeTag, showApiError, t]
  );

  if (isLoading) return <PageLoading message={t("page.loading")} />;
  if (error) return <PageError error={error} onRetry={refetch} />;

  const totalContacts = contactStats?.total_contacts ?? 0;
  const isEmptyAccount = totalContacts === 0 && !activeTag && baseId === NO_BASE;

  const emptyActions = (
    <>
      <Button type="button" variant="outline" onClick={() => setShowUploadDialog(true)}>
        <Upload aria-hidden="true" />
        {t("page.importContacts")}
      </Button>
      <Button type="button" onClick={() => setShowAddDialog(true)}>
        <Plus aria-hidden="true" />
        {t("actions.addContact")}
      </Button>
    </>
  );

  const actions = (
    <>
      <Button type="button" variant="outline" onClick={() => setShowExportDialog(true)}>
        <Download aria-hidden="true" />
        {t("page.exportCsv")}
      </Button>
      {emptyActions}
    </>
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHead
        word={t("page.word")}
        title={t("page.title")}
        description={t("page.description")}
        actions={isEmptyAccount ? undefined : actions}
      />

      {isEmptyAccount ? (
        <PageEmpty
          icon={Users}
          title={t("page.empty.title")}
          description={<p>{t("page.empty.description")}</p>}
          action={emptyActions}
        />
      ) : (
        <>
          <ContactStats
            total={totalContacts}
            processedThisMonth={contactStats?.processed_this_month ?? 0}
            conversionPct={contactStats?.conversion_pct}
          />
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-64 flex-1">
              <Search
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                type="search"
                className="pl-10"
                value={globalFilter}
                onChange={(event) => setGlobalFilter(event.target.value)}
                placeholder={t("page.searchPlaceholder")}
                aria-label={t("page.searchLabel")}
              />
            </div>
            {bases.length > 0 && (
              <FilterSelect
                label={t("page.baseFilter.label")}
                allLabel={t("page.baseFilter.all")}
                value={baseId}
                options={bases.map((base) => ({
                  value: base.id,
                  label: `${base.title} (${format.number(base.contacts)})`,
                }))}
                onChange={setBaseId}
              />
            )}
          </div>

          <TagFilterBar
            totalContacts={totalContacts}
            tags={serverTags}
            draftTags={pendingDraftTags}
            activeTag={activeTag}
            onSelect={setActiveTag}
            onCreate={() => setShowTagDialog(true)}
            onDelete={handleDeleteTag}
          />

          <Card className="overflow-hidden p-0">
            <Table
              data={contacts}
              search={globalFilter}
              onDelete={handleDeleteContact}
              onEditTags={setEditingContact}
              onToggleDoNotCall={handleToggleDoNotCall}
              onToggleConsent={handleToggleConsent}
            />
            <p className="text-muted-foreground px-4 py-3 text-sm">
              {t("page.shownCount", { shown: contacts.length, count: totalContacts })}
            </p>
          </Card>
        </>
      )}

      {showAddDialog && (
        <AddContactDialog
          tagOptions={tagOptions}
          onSubmit={handleAddContact}
          onClose={() => setShowAddDialog(false)}
        />
      )}
      {showTagDialog && (
        <CreateTagDialog
          existingTags={tagOptions}
          onCreated={handleCreateTag}
          onClose={() => setShowTagDialog(false)}
        />
      )}
      {editingContact && (
        <EditTagsDialog
          contact={editingContact}
          tagOptions={tagOptions}
          isSaving={updateContact.isPending}
          onSave={handleSaveTags}
          onClose={() => setEditingContact(null)}
        />
      )}
      {showUploadDialog && <ImportContactsDialog onClose={() => setShowUploadDialog(false)} />}
      {showExportDialog && (
        <ExportContactsDialog
          search={globalFilter || undefined}
          onClose={() => setShowExportDialog(false)}
        />
      )}
    </div>
  );
};

export default ContactsPage;
