"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { ArrowRight } from "lucide-react";
import { VoiceWave } from "@/components/dashboard";
import { CallResultCell } from "@/components/dashboard/call-result-cell";
import { TableCell, TableRow } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import { formatDuration, maskPhone } from "@/lib/utils";
import type { CallLog, Agent } from "@dashboard/types";

const WAVE_BARS = 14;
const LONG_CALL_SEC = 330;

export interface RecentCallRowProps {
  call: CallLog;
  agents: Agent[];
}

export const RecentCallRow = ({ call, agents }: RecentCallRowProps) => {
  const t = useTranslations("overview.recentCalls");
  const format = useFormatters();
  const router = useRouter();
  const agentName = agents.find((agent) => agent.id === call.agent_id)?.name ?? "—";
  const durationSec = call.duration_sec ?? 0;

  const navigate = (): void => router.push(`/dashboard/call-logs/${call.id}`);

  return (
    <TableRow
      className="cursor-pointer"
      tabIndex={0}
      role="link"
      aria-label={t("rowLabel", { phone: maskPhone(call.phone) })}
      onClick={navigate}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        navigate();
      }}
    >
      <TableCell className="font-mono font-medium tabular-nums">{maskPhone(call.phone)}</TableCell>
      <TableCell>{agentName}</TableCell>
      <TableCell className="font-mono tabular-nums">
        <span className="flex items-center gap-3">
          <VoiceWave
            fraction={Math.min(1, durationSec / LONG_CALL_SEC)}
            bars={WAVE_BARS}
            className="h-5 w-20"
          />
          {durationSec ? formatDuration(durationSec) : "—"}
        </span>
      </TableCell>
      <TableCell>
        <CallResultCell call={call} />
      </TableCell>
      <TableCell className="text-muted-foreground font-mono tabular-nums">
        {format.relativeTime(call.created_at)}
      </TableCell>
      <TableCell>
        <ArrowRight className="text-muted-foreground size-4" aria-hidden="true" />
      </TableCell>
    </TableRow>
  );
};
