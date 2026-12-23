"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const subscribe = (): (() => void) => () => undefined;
const getClientSnapshot = (): boolean => false;
const getServerSnapshot = (): boolean => true;

interface ServerHtmlOnlyProps {
  children: ReactNode;
}

// Inline scripts only run when parsed from server HTML. A copy React creates on the client
// (soft navigation) never runs, and React 19.3 logs "Encountered a script tag" for it.
export function ServerHtmlOnly({ children }: ServerHtmlOnlyProps) {
  const isServerHtml = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  return isServerHtml ? children : null;
}
