import { AgentsOverview } from "./_components/agents-overview";
import { parseAgentType } from "./_lib/agent-type";

interface AgentsPageProps {
  searchParams: Promise<{ type?: string | string[] }>;
}

const AgentsPage = async ({ searchParams }: AgentsPageProps) => {
  const { type } = await searchParams;

  return <AgentsOverview type={parseAgentType(type)} />;
};

export default AgentsPage;
