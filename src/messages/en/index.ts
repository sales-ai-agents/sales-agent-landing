import type { Messages } from "next-intl";

import agentForm from "./agent-form.json";
import agents from "./agents.json";
import assistant from "./assistant.json";
import auth from "./auth.json";
import balance from "./balance.json";
import billing from "./billing.json";
import callConfig from "./call-config.json";
import callLogs from "./call-logs.json";
import callResults from "./call-results.json";
import campaigns from "./campaigns.json";
import common from "./common.json";
import connectNumber from "./connect-number.json";
import contactImport from "./contact-import.json";
import contacts from "./contacts.json";
import errors from "./errors.json";
import feedback from "./feedback.json";
import integrations from "./integrations.json";
import interfaceLanguage from "./interface-language.json";
import numbers from "./numbers.json";
import onboarding from "./onboarding.json";
import overview from "./overview.json";
import plans from "./plans.json";
import quickStart from "./quick-start.json";
import settings from "./settings.json";
import shell from "./shell.json";
import telegram from "./telegram.json";
import templateFields from "./template-fields.json";
import textAgents from "./text-agents.json";
import validation from "./validation.json";

const messages = {
  agentForm,
  agents,
  assistant,
  auth,
  balance,
  billing,
  callConfig,
  callLogs,
  callResults,
  campaigns,
  common,
  connectNumber,
  contactImport,
  contacts,
  errors,
  feedback,
  integrations,
  interfaceLanguage,
  numbers,
  onboarding,
  overview,
  plans,
  quickStart,
  settings,
  shell,
  telegram,
  templateFields,
  textAgents,
  validation,
} satisfies Messages;

export default messages;
