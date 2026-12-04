export const countPlaceholders = (text: string, pattern: string | undefined): number => {
  if (!pattern) return 0;
  try {
    return text.match(new RegExp(pattern, "g"))?.length ?? 0;
  } catch {
    return 0;
  }
};
