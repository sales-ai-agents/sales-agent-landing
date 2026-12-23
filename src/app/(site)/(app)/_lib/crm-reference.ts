export type CrmReferenceKind = "card" | "lead" | "deal";

export interface CrmReference {
  kind: CrmReferenceKind;
  id: string;
}

const CRM_REFERENCE_KINDS: ReadonlySet<string> = new Set<CrmReferenceKind>([
  "card",
  "lead",
  "deal",
]);

const isCrmReferenceKind = (value: string): value is CrmReferenceKind =>
  CRM_REFERENCE_KINDS.has(value);

export const parseCrmReference = (externalId: string | null): CrmReference | null => {
  if (!externalId) return null;

  const [kind, id] = externalId.split(":");
  return isCrmReferenceKind(kind) && id ? { kind, id } : null;
};
