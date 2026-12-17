import { useEffect, useRef, type RefObject } from "react";

export const useScrollToBottom = (trigger: unknown): RefObject<HTMLDivElement | null> => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    element.scrollTop = element.scrollHeight;
  }, [trigger]);

  return scrollRef;
};
