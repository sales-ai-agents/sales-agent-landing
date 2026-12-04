import { useChatTemplates } from "@dashboard/hooks";
import { countPlaceholders } from "./placeholders";

export const useUnfilledPlaceholders = (texts: string[]): number => {
  const { data } = useChatTemplates();

  return texts.reduce(
    (total, text) => total + countPlaceholders(text, data?.placeholder_pattern),
    0
  );
};
