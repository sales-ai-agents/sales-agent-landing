import type { ReactNode } from "react";

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="font-body relative flex min-h-screen flex-col overflow-x-hidden">
      {children}
    </div>
  );
}
