import type { TranslationKey, Translator } from "@/lib/i18n/types";
import type { ChatChannel } from "@dashboard/types";

const TELEGRAM_BASE_URL = "https://t.me";

export const getTelegramUrl = (handle: string): string => `${TELEGRAM_BASE_URL}/${handle}`;

export const getChannelHandle = (channel: ChatChannel): string => {
  const handle = channel.kind === "tg_business" ? channel.tg_username : channel.bot_username;
  return (handle ?? "").replace(/^@/, "");
};

export const getChannelUrl = (channel: ChatChannel): string | null => {
  const handle = getChannelHandle(channel);
  return handle ? getTelegramUrl(handle) : null;
};

export const getChannelErrorLabel = (
  t: Translator<"telegram">,
  channel: ChatChannel
): string | null => {
  if (!channel.last_error) return null;
  const key = `channelErrors.${channel.last_error}` as TranslationKey<"telegram">;
  return t.has(key) ? t(key) : null;
};
