import { Skeleton } from "@/components/ui";

export const AssistantLoading = () => (
  <div role="status" aria-label="Завантаження розмови" className="flex flex-1 flex-col gap-3 p-4">
    <Skeleton className="h-12 w-3/4 rounded-xl" />
    <Skeleton className="ml-auto h-8 w-1/2 rounded-xl" />
    <Skeleton className="h-16 w-4/5 rounded-xl" />
  </div>
);
