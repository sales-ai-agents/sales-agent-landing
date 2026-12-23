import Link from "next/link";
import { useTranslations } from "next-intl";
import { Badge, buttonVariants, Card, CardTitle } from "@/components/ui";
import { TagBadge } from "@/components/dashboard";
import type { CallContact } from "@dashboard/types";

interface ContactCardProps {
  contact: CallContact | null | undefined;
  phone: string;
}

const EMPTY_VALUE = "—";

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <>
    <dt className="caption text-muted-foreground self-center">{label}</dt>
    <dd className="text-sm">{children}</dd>
  </>
);

const KnownContact = ({ contact, phone }: { contact: CallContact; phone: string }) => {
  const t = useTranslations("callLogs.contactCard");
  const tFields = useTranslations("common.fields");
  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3">
        <Row label={tFields("name")}>{contact.name || EMPTY_VALUE}</Row>
        <Row label={tFields("phone")}>
          <b className="tabular-nums">{contact.phone || phone}</b>
        </Row>
        <Row label={t("email")}>{contact.email || EMPTY_VALUE}</Row>
        <Row label={tFields("tags")}>
          {contact.tags.length > 0 ? (
            <span className="flex flex-wrap gap-1.5">
              {contact.tags.map((tag) => (
                <TagBadge key={tag} tag={tag} />
              ))}
            </span>
          ) : (
            EMPTY_VALUE
          )}
        </Row>
      </dl>
      {contact.do_not_call && <Badge variant="destructive">{t("doNotCall")}</Badge>}
    </>
  );
};

const UnknownContact = ({ phone }: { phone: string }) => {
  const t = useTranslations("callLogs.contactCard");
  const tFields = useTranslations("common.fields");
  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3">
        <Row label={tFields("phone")}>
          <b className="tabular-nums">{phone}</b>
        </Row>
      </dl>
      <p className="text-muted-foreground text-sm">{t("unknown")}</p>
      <Link
        className={buttonVariants({ variant: "link", className: "w-fit px-0" })}
        href="/dashboard/contacts"
      >
        {t("goToContacts")}
      </Link>
    </>
  );
};

export const ContactCard = ({ contact, phone }: ContactCardProps) => {
  const t = useTranslations("callLogs.contactCard");
  return (
    <Card className="flex flex-col gap-3 p-6">
      <CardTitle className="text-lg">{t("title")}</CardTitle>
      {contact ? (
        <KnownContact contact={contact} phone={phone} />
      ) : (
        <UnknownContact phone={phone} />
      )}
    </Card>
  );
};
