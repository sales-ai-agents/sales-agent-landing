"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { TriangleAlert } from "lucide-react";
import {
  Badge,
  Card,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsList,
  TabsTrigger,
  type BadgeProps,
} from "@/components/ui";
import { useApiErrorToast } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useUpdateNumber } from "@dashboard/hooks";
import type {
  Agent,
  AgentNumber,
  NumberDirection,
  NumberSource,
  NumberStatus,
  UpdateNumberParams,
} from "@dashboard/types";
import {
  formatDailyCap,
  formatNumberHours,
  resolveCallerIdBadge,
  resolveNumberTypeLabel,
} from "../_lib/labels";
import { DeleteNumberDialog } from "./delete-number-dialog";
import { NumberScheduleDialog } from "./number-schedule-dialog";

interface NumbersTableProps {
  numbers: AgentNumber[];
  agents: Agent[];
}

const UNASSIGNED_VALUE = "0";
const DIRECTIONS: NumberDirection[] = ["inbound", "outbound", "both"];

type BadgeVariant = NonNullable<BadgeProps["variant"]>;

const SOURCE_VARIANTS: Record<NumberSource, BadgeVariant> = {
  assigned: "secondary",
  forward: "warning",
  sip: "muted",
};

const STATUS_VARIANTS: Record<NumberStatus, BadgeVariant> = {
  ready: "success",
  verification_required: "warning",
  disabled: "muted",
};

const renderAgentLabel = (value: string | null, agents: Agent[], fallback: string): string =>
  agents.find((item) => String(item.id) === value)?.name ?? fallback;

const NumberLimits = ({ number }: { number: AgentNumber }) => {
  const t = useTranslations("numbers");
  const details = [formatNumberHours(number), formatDailyCap(t, number.daily_cap)].filter(Boolean);
  if (details.length === 0) return null;
  return <div className="text-muted-foreground mt-1 text-xs">{details.join(" · ")}</div>;
};

type UpdateHandler = (number: AgentNumber, params: UpdateNumberParams, message: string) => void;

interface AgentCellProps {
  number: AgentNumber;
  agents: Agent[];
  onAssign: (number: AgentNumber, value: string | null) => void;
}

const AgentCell = ({ number, agents, onAssign }: AgentCellProps) => {
  const t = useTranslations("numbers.table.agent");
  const hasAgents = agents.length > 0;
  const placeholder = t("placeholder");
  return (
    <TableCell className="max-w-60">
      <Select
        value={number.agent_id ? String(number.agent_id) : UNASSIGNED_VALUE}
        onValueChange={(value) => onAssign(number, value)}
        disabled={!hasAgents}
      >
        <SelectTrigger className="w-full" aria-label={t("label", { phone: number.phone })}>
          <SelectValue>{(value) => renderAgentLabel(value, agents, placeholder)}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={UNASSIGNED_VALUE}>{placeholder}</SelectItem>
          {agents.map((agent) => (
            <SelectItem key={agent.id} value={String(agent.id)}>
              {agent.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {!hasAgents && (
        <p className="text-muted-foreground mt-1.5 text-xs whitespace-normal">
          {t.rich("createFirst", {
            link: (chunks) => (
              <Link className="text-primary hover:underline" href="/dashboard/agents/create">
                {chunks}
              </Link>
            ),
          })}
        </p>
      )}
      {hasAgents && number.agent_id === 0 && (
        <p className="text-destructive mt-1.5 flex items-center gap-1.5 text-xs">
          <TriangleAlert className="size-3.5" aria-hidden="true" />
          {t("missing")}
        </p>
      )}
    </TableCell>
  );
};

const DirectionCell = ({ number, onUpdate }: { number: AgentNumber; onUpdate: UpdateHandler }) => {
  const t = useTranslations("numbers.table");
  return (
    <TableCell>
      <Tabs
        value={number.direction}
        onValueChange={(value) => {
          if (value !== number.direction) {
            onUpdate(number, { direction: value as NumberDirection }, t("toasts.directionUpdated"));
          }
        }}
        className={cn(!number.is_active && "opacity-50")}
      >
        <TabsList aria-label={t("directionLabel", { phone: number.phone })} className="h-9">
          {DIRECTIONS.map((direction) => (
            <TabsTrigger key={direction} value={direction} className="px-3 text-xs">
              {t(`direction.${direction}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <NumberLimits number={number} />
    </TableCell>
  );
};

interface NumberRowProps {
  number: AgentNumber;
  agents: Agent[];
  onUpdate: UpdateHandler;
  onAssign: (number: AgentNumber, value: string | null) => void;
}

const NumberRow = ({ number, agents, onUpdate, onAssign }: NumberRowProps) => {
  const t = useTranslations("numbers");
  const callerId = resolveCallerIdBadge(t, number.caller_id);
  return (
    <TableRow>
      <TableCell>
        <b className="tabular-nums">{number.phone}</b>
        <br />
        <span className="text-muted-foreground text-xs">
          {number.provider || resolveNumberTypeLabel(t, number)}
        </span>
      </TableCell>
      <TableCell>
        <Badge variant={SOURCE_VARIANTS[number.source]} title={callerId.hint ?? callerId.label}>
          {t(`table.source.${number.source}`)}
        </Badge>
      </TableCell>
      <AgentCell number={number} agents={agents} onAssign={onAssign} />
      <DirectionCell number={number} onUpdate={onUpdate} />
      <TableCell>
        <Badge variant={STATUS_VARIANTS[number.status]} dot>
          {t(`table.status.${number.status}`)}
        </Badge>
      </TableCell>
      <TableCell>
        <label className="flex items-center gap-2 text-sm font-medium">
          <Switch
            checked={number.is_active}
            aria-label={t("table.activeLabel", { phone: number.phone })}
            onCheckedChange={(checked) =>
              onUpdate(
                number,
                { is_active: checked },
                checked ? t("table.toasts.enabled") : t("table.toasts.disabled")
              )
            }
          />
          {number.is_active ? t("table.yes") : t("table.no")}
        </label>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1">
          {number.direction !== "inbound" && <NumberScheduleDialog number={number} />}
          <DeleteNumberDialog id={number.id} phone={number.phone} source={number.source} />
        </div>
      </TableCell>
    </TableRow>
  );
};

export const NumbersTable = ({ numbers, agents }: NumbersTableProps) => {
  const t = useTranslations("numbers.table");
  const tFields = useTranslations("common.fields");
  const showApiError = useApiErrorToast();
  const updateNumber = useUpdateNumber();

  const headings = [
    tFields("number"),
    t("columns.display"),
    t("columns.assignedAgent"),
    t("columns.direction"),
    tFields("status"),
    t("columns.active"),
    tFields("actions"),
  ];

  const update: UpdateHandler = (number, params, successMessage) => {
    updateNumber.mutate(
      { id: number.id, ...params },
      {
        onSuccess: () => toast.success(successMessage),
        onError: (error) => showApiError(error, "number"),
      }
    );
  };

  const handleAssign = (number: AgentNumber, value: string | null): void => {
    if (value === null) return;
    const currentValue = number.agent_id ? String(number.agent_id) : UNASSIGNED_VALUE;
    if (value === currentValue) return;
    update(number, { agent_id: Number(value) }, t("toasts.agentUpdated"));
  };

  return (
    <Card className="overflow-hidden p-0">
      <Table className="min-w-225">
        <TableHeader>
          <TableRow>
            {headings.map((heading) => (
              <TableHead key={heading}>{heading}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {numbers.map((number) => (
            <NumberRow
              key={number.id}
              number={number}
              agents={agents}
              onUpdate={update}
              onAssign={handleAssign}
            />
          ))}
        </TableBody>
      </Table>
      <p className="text-muted-foreground border-t px-4 py-3 text-sm">
        {t("summary", { count: numbers.length })}
      </p>
    </Card>
  );
};
