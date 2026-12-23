"use client";

import { Pencil, Search, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { TagBadge } from "@/components/dashboard";
import {
  Badge,
  Button,
  Switch,
  Table as UiTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import type { Contact } from "@dashboard/types";
import { formatConsentLabel, formatLastCallResult } from "../_lib/utils";

interface TableProps {
  data: Contact[];
  search: string;
  onDelete: (id: number) => void;
  onEditTags: (contact: Contact) => void;
  onToggleDoNotCall: (id: number, current: boolean) => void;
  onToggleConsent: (id: number, current: Contact["consent"]) => void;
}

const COLUMN_COUNT = 7;

const normalize = (value: string): string => value.toLowerCase().replace(/\s/g, "");

const matchesSearch = (contact: Contact, search: string): boolean => {
  const query = normalize(search);
  if (!query) return true;
  return normalize(contact.name).includes(query) || normalize(contact.phone).includes(query);
};

const EmptyRow = () => {
  const t = useTranslations("contacts.table");
  return (
    <TableRow>
      <TableCell colSpan={COLUMN_COUNT}>
        <div className="text-muted-foreground flex flex-col items-center gap-2 py-10">
          <span className="bg-muted grid size-12 place-items-center rounded-full">
            <Search className="size-5" aria-hidden="true" />
          </span>
          <b className="text-foreground">{t("empty")}</b>
        </div>
      </TableCell>
    </TableRow>
  );
};

interface ContactRowProps {
  contact: Contact;
  onDelete: (id: number) => void;
  onEditTags: (contact: Contact) => void;
  onToggleDoNotCall: (id: number, current: boolean) => void;
  onToggleConsent: (id: number, current: Contact["consent"]) => void;
}

const ConsentCell = ({
  contact,
  onToggleConsent,
}: Pick<ContactRowProps, "contact" | "onToggleConsent">) => {
  const t = useTranslations("contacts.consent");
  const format = useFormatters();
  if (contact.consent === "") return <span className="text-muted-foreground">—</span>;
  const consent = formatConsentLabel(contact.consent, t);
  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        className="cursor-pointer rounded-full"
        onClick={() => onToggleConsent(contact.id, contact.consent)}
        aria-label={t("toggle")}
      >
        <Badge variant={contact.consent === "granted" ? "success" : "warning"} dot>
          {consent.label}
        </Badge>
      </button>
      {contact.consent_at && (
        <span className="text-muted-foreground text-xs">
          {format.dateShort(contact.consent_at)}
          {contact.consent_source ? ` · ${contact.consent_source}` : ""}
        </span>
      )}
    </div>
  );
};

const LastActionCell = ({ contact }: { contact: Contact }) => {
  const t = useTranslations("contacts.lastCallResult");
  const tOutcomes = useTranslations("callResults.outcomes");
  const format = useFormatters();
  if (!contact.last_call_at) return <span className="text-muted-foreground">—</span>;
  return (
    <div className="flex flex-col">
      <b>{formatLastCallResult(contact.last_call_result, t, tOutcomes) || "—"}</b>
      <span className="text-muted-foreground text-xs">
        {format.dateShort(contact.last_call_at)}
      </span>
    </div>
  );
};

const ContactRow = ({
  contact,
  onDelete,
  onEditTags,
  onToggleDoNotCall,
  onToggleConsent,
}: ContactRowProps) => {
  const t = useTranslations("contacts");
  return (
    <TableRow>
      <TableCell className="font-medium">{contact.name || "—"}</TableCell>
      <TableCell className="tabular-nums">{contact.phone}</TableCell>
      <TableCell>
        <div className="flex flex-wrap items-center gap-1">
          {(contact.tags ?? []).map((tag) => (
            <TagBadge key={tag} tag={tag} />
          ))}
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onEditTags(contact)}
            aria-label={t("actions.editTags")}
          >
            <Pencil aria-hidden="true" />
          </Button>
        </div>
      </TableCell>
      <TableCell>
        <ConsentCell contact={contact} onToggleConsent={onToggleConsent} />
      </TableCell>
      <TableCell>
        <LastActionCell contact={contact} />
      </TableCell>
      <TableCell>
        <Switch
          checked={contact.do_not_call}
          onCheckedChange={() => onToggleDoNotCall(contact.id, contact.do_not_call)}
          aria-label={t("table.doNotCallLabel", { name: contact.name || contact.phone })}
        />
      </TableCell>
      <TableCell>
        <Button
          type="button"
          variant="destructive"
          size="icon-xs"
          onClick={() => onDelete(contact.id)}
          aria-label={t("actions.deleteContact")}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </TableCell>
    </TableRow>
  );
};

export const Table = ({ data, search, ...handlers }: TableProps) => {
  const t = useTranslations("contacts");
  const tFields = useTranslations("common.fields");
  const rows = data.filter((contact) => matchesSearch(contact, search));
  return (
    <UiTable>
      <TableHeader>
        <TableRow>
          <TableHead>{tFields("name")}</TableHead>
          <TableHead>{tFields("phone")}</TableHead>
          <TableHead>{tFields("tags")}</TableHead>
          <TableHead>{t("consent.column")}</TableHead>
          <TableHead>{t("table.columns.lastAction")}</TableHead>
          <TableHead>{t("table.columns.doNotCall")}</TableHead>
          <TableHead>
            <span className="sr-only">{tFields("actions")}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && <EmptyRow />}
        {rows.map((contact) => (
          <ContactRow key={contact.id} contact={contact} {...handlers} />
        ))}
      </TableBody>
    </UiTable>
  );
};
