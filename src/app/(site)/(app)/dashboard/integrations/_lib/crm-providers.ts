import type { Translator } from "@/lib/i18n/types";
import type { CrmIntegration, CrmProvider, CrmPushMode } from "@dashboard/types";

export interface CrmCredentialField {
  name: "api_key" | "webhook_url";
  isSecret: boolean;
}

export interface CrmProviderConfig {
  id: CrmProvider;
  name: string;
  credential: CrmCredentialField;
}

export const CRM_SETUP_STEPS = ["open", "configure", "paste"] as const;

export const CRM_PROVIDERS: Record<CrmProvider, CrmProviderConfig> = {
  bitrix24: {
    id: "bitrix24",
    name: "Bitrix24",
    credential: { name: "webhook_url", isSecret: false },
  },
  keycrm: {
    id: "keycrm",
    name: "KeyCRM",
    credential: { name: "api_key", isSecret: true },
  },
};

export const CRM_PROVIDER_IDS: ReadonlySet<string> = new Set(Object.keys(CRM_PROVIDERS));

export const isCrmProvider = (id: string): id is CrmProvider => CRM_PROVIDER_IDS.has(id);

export const CRM_PUSH_MODES: readonly CrmPushMode[] = ["important", "conversations", "all"];

export const DEFAULT_PUSH_MODE: CrmPushMode = "important";

export const CRM_DEFAULT_OPTION = "default";

type CrmTranslator = Translator<"integrations.crm">;

export const describeCrmMode = (
  { provider, mode }: CrmIntegration,
  t: CrmTranslator
): string | null => {
  if (provider === "keycrm") return t("modeHints.keycrm");
  if (mode === "classic" || mode === "simple") return t(`modeHints.${mode}`);
  return null;
};

const TEST_RECORD_KINDS = ["card", "lead", "deal"] as const;

type TestRecordKind = (typeof TEST_RECORD_KINDS)[number];

const isTestRecordKind = (kind: string): kind is TestRecordKind =>
  (TEST_RECORD_KINDS as readonly string[]).includes(kind);

export const describeCrmTestCreated = (externalId: string, t: CrmTranslator): string => {
  const [kind] = externalId.split(":");
  return isTestRecordKind(kind)
    ? t(`settings.testCreated.${kind}`)
    : t("settings.testCreated.other");
};
