import { SANTA_LINE_SLUG } from "@/content/blog/santa-line";

/** Imported by the proxy, so this module must not pull in post content. */
export const EMBEDDED_POST_SLUGS = {
  santaClausLine: SANTA_LINE_SLUG,
  scenarios: "scenarios",
  missedCalls: "missed-calls",
  agentVsAdmin: "agent-vs-admin",
  crmInADay: "crm-in-a-day",
  myths: "myths",
  scriptTips: "script-tips",
} as const;
