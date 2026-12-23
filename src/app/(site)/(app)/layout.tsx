import React from "react";
import { NextIntlClientProvider } from "next-intl";

import DashboardShell from "./dashboard-shell";

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <NextIntlClientProvider>
      <DashboardShell>{children}</DashboardShell>
    </NextIntlClientProvider>
  );
};

export default AppLayout;
