import type { DemoLine, DemoLineText } from "@/components/landing/demo-scenarios/types";

export const agent = (at: number, text: DemoLineText): DemoLine => ({
  speaker: "agent",
  at,
  text,
});

export const client = (at: number, text: DemoLineText): DemoLine => ({
  speaker: "client",
  at,
  text,
});
