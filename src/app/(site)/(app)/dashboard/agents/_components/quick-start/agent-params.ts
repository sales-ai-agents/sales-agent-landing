import { toCallTypeId } from "@/lib/call-config/schema";
import { DEFAULT_NUMBER_ID } from "@/lib/schemas";
import type { AgentTemplate, CreateAgentParams, TestCallParams, Voice } from "@dashboard/types";

interface AgentSource {
  readonly template: AgentTemplate;
  readonly voice: Voice | undefined;
  readonly company: string;
  readonly instructions: string;
  readonly reportFields: string;
}

const NAME_SEPARATOR = " — ";

const buildAgentName = ({ voice, company, template }: AgentSource): string =>
  [voice?.name, company || template.title].filter(Boolean).join(NAME_SEPARATOR);

const buildBaseParams = (source: AgentSource) => {
  const callType = toCallTypeId(source.template.id);
  return {
    name: buildAgentName(source),
    voice: source.voice?.key,
    instructions: source.instructions,
    report_fields: source.reportFields,
    ...(callType && { call_type: callType }),
  };
};

export const buildTestCallParams = (source: AgentSource, phone: string): TestCallParams => ({
  ...buildBaseParams(source),
  phone,
});

export const buildCreateParams = (source: AgentSource): CreateAgentParams => ({
  ...buildBaseParams(source),
  call_direction: source.template.call_direction,
  contact_ids: [],
  number_id: DEFAULT_NUMBER_ID,
});
