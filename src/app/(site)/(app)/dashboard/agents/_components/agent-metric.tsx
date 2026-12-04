interface AgentMetricProps {
  label: string;
  value: string;
}

export const AgentMetric = ({ label, value }: AgentMetricProps) => (
  <div className="flex flex-col gap-1">
    <span className="caption text-muted-foreground">{label}</span>
    <b className="font-heading text-2xl">{value}</b>
  </div>
);
