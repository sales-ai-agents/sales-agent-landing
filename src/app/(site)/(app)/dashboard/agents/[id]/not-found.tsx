import Link from "next/link";
import { Bot } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui";
import React from "react";

const AgentNotFound = () => {
  const t = useTranslations("agents.notFound");

  return (
    <div className="flex h-full min-h-[70vh] flex-col items-center justify-center gap-4">
      <Bot className="text-primary h-10 w-10" />
      <div className="text-center">
        <h3 className="text-2xl font-medium">{t("title")}</h3>
        <p className="text-muted-foreground mt-1 text-lg">{t("description")}</p>
      </div>
      <Link href="/dashboard/agents" className={buttonVariants({ variant: "outline" })}>
        {t("back")}
      </Link>
    </div>
  );
};

export default AgentNotFound;
