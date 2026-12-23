import type { Messages } from "next-intl";

export const pickMessages = <TNamespace extends keyof Messages>(
  messages: Messages,
  namespaces: readonly TNamespace[]
): Pick<Messages, TNamespace> =>
  Object.fromEntries(namespaces.map((namespace) => [namespace, messages[namespace]])) as Pick<
    Messages,
    TNamespace
  >;
