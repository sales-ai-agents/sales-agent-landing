import { CLAUDE_CONNECTOR_URL } from "@/lib/constants";

export const CLAUDE_CODE_COMMAND = `claude mcp add --transport http calls4u ${CLAUDE_CONNECTOR_URL}`;

export const CLAUDE_EXAMPLE_PROMPTS = ["createAgent", "callStats", "callbackRequests"] as const;

export interface ConnectorStep {
  title: string;
  description: string;
}

export const CLAUDE_CHAT_STEPS = [
  "copyServerUrl",
  "openConnectors",
  "fillFields",
  "signIn",
  "enableInChat",
] as const;

export const CLAUDE_CODE_STEPS = ["runCommand", "signIn", "askAboutCalls"] as const;

export const CLAUDE_CAN_SEE = [
  "calls",
  "conversation",
  "agents",
  "contacts",
  "billing",
  "numbers",
] as const;

export const CLAUDE_CAN_DO = [
  "createAgent",
  "editScript",
  "testCall",
  "manageContacts",
  "pauseAgent",
] as const;
