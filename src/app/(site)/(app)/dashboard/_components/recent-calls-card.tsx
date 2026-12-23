import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  Card,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import type { Agent, CallLog } from "@dashboard/types";
import { RecentCallRow } from "./recent-call-row";
interface RecentCallsCardProps {
  calls: CallLog[];
  agents: Agent[];
}
export const RecentCallsCard = ({ calls, agents }: RecentCallsCardProps) => {
  const t = useTranslations("overview.recentCalls");
  const tFields = useTranslations("common.fields");
  const headings = [
    t("columns.client"),
    tFields("agent"),
    t("columns.duration"),
    t("columns.result"),
    t("columns.time"),
  ];
  return (
    <Card className="gap-0 overflow-hidden p-0">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 p-6">
        <CardTitle>{t("title")}</CardTitle>
        <Link
          className="text-primary text-sm font-medium hover:underline"
          href="/dashboard/call-logs"
        >
          {t("viewAll")}
        </Link>
      </CardHeader>
      {calls.length === 0 ? (
        <p className="text-muted-foreground px-6 py-8 text-center text-sm">{t("empty")}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {headings.map((heading) => (
                <TableHead key={heading}>{heading}</TableHead>
              ))}
              <TableHead className="w-10">
                <span className="sr-only">{tFields("actions")}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {calls.map((call) => (
              <RecentCallRow key={call.id} call={call} agents={agents} />
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
};
