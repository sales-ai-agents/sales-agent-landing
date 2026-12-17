import type { MouseEvent } from "react";
import { useRouter } from "next/navigation";

import { isInternalPath } from "@/lib/chat-markdown";

const hasModifierKey = (event: MouseEvent): boolean =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

export const useInternalLinkClick = (onNavigate: () => void) => {
  const router = useRouter();

  return (event: MouseEvent<HTMLElement>): void => {
    if (event.defaultPrevented || hasModifierKey(event)) return;

    const href = (event.target as HTMLElement).closest("a")?.getAttribute("href");
    if (!href || !isInternalPath(href)) return;

    event.preventDefault();
    router.push(href);
    onNavigate();
  };
};
