import { useEffect } from "react";

export const useScrollToHash = (isReady: boolean): void => {
  useEffect(() => {
    if (!isReady) return;

    const elementId = window.location.hash.slice(1);
    if (!elementId) return;

    document.getElementById(elementId)?.scrollIntoView();
  }, [isReady]);
};
