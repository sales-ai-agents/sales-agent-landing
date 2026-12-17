import type { AssistantAction } from "@dashboard/types";
import { AssistantActionItem } from "./assistant-action-item";

interface AssistantActionListProps {
  actions: AssistantAction[];
  onNavigate: () => void;
}

export const AssistantActionList = ({ actions, onNavigate }: AssistantActionListProps) => {
  if (actions.length === 0) return null;

  return (
    <ul aria-label="Виконані дії" className="flex flex-col gap-1.5">
      {actions.map((action, index) => (
        <AssistantActionItem
          key={`${action.tool}-${action.id ?? index}`}
          action={action}
          onNavigate={onNavigate}
        />
      ))}
    </ul>
  );
};
