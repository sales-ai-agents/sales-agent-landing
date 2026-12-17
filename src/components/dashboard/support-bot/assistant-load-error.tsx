import { Button } from "@/components/ui";

interface AssistantLoadErrorProps {
  onRetry: () => void;
}

export const AssistantLoadError = ({ onRetry }: AssistantLoadErrorProps) => (
  <div role="alert" className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
    <p className="text-muted-foreground text-center text-sm">
      Не вдалося завантажити розмову. Спробуйте ще раз.
    </p>
    <Button type="button" variant="outline" size="sm" onClick={onRetry}>
      Повторити
    </Button>
  </div>
);
