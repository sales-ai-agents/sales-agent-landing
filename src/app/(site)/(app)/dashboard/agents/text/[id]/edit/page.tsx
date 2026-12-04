import { EditTextAgent } from "./_components/edit-text-agent";

interface EditTextAgentPageProps {
  params: Promise<{ id: string }>;
}

const EditTextAgentPage = async ({ params }: EditTextAgentPageProps) => {
  const { id } = await params;

  return <EditTextAgent agentId={id} />;
};

export default EditTextAgentPage;
