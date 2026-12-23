import type { Messages, NamespaceKeys, NestedKeyOf, useTranslations } from "next-intl";

export type MessageNamespace = NamespaceKeys<Messages, NestedKeyOf<Messages>>;

export type Translator<Namespace extends MessageNamespace = never> = ReturnType<
  typeof useTranslations<Namespace>
>;

export type TranslationKey<Namespace extends MessageNamespace> = Parameters<
  Translator<Namespace>
>[0];
