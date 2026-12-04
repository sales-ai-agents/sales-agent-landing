import type { ChatChannel, ChatChannelKind } from "@dashboard/types";

const TELEGRAM_BASE_URL = "https://t.me";

export const CHANNEL_KIND_LABELS: Record<ChatChannelKind, string> = {
  tg_business: "особистий акаунт",
  tg_bot: "свій бот",
};

export const getTelegramUrl = (handle: string): string => `${TELEGRAM_BASE_URL}/${handle}`;

export const getChannelHandle = (channel: ChatChannel): string => {
  const handle = channel.kind === "tg_business" ? channel.tg_username : channel.bot_username;
  return (handle ?? "").replace(/^@/, "");
};

export const getChannelUrl = (channel: ChatChannel): string | null => {
  const handle = getChannelHandle(channel);
  return handle ? getTelegramUrl(handle) : null;
};

const CHANNEL_ERROR_LABELS: Record<string, string> = {
  no_reply_rights:
    "Telegram не дав боту права відповідати. Увімкніть відповіді в налаштуваннях «Чат-боти».",
  disconnected: "Бота відключено в Telegram. Підключіть його ще раз.",
  business_connection_invalid: "Підключення Telegram стало недійсним. Підключіть бота ще раз.",
  paused_by_owner: "Бота призупинено в налаштуваннях Telegram.",
};

export const getChannelErrorLabel = (channel: ChatChannel): string | null =>
  channel.last_error ? (CHANNEL_ERROR_LABELS[channel.last_error] ?? null) : null;
