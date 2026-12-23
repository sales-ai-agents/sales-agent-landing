"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button, Card, Input, Label, buttonVariants } from "@/components/ui";
import { PageHead, PageLoading } from "@/components/dashboard";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { useApiErrorToast } from "@/lib/hooks";
import {
  useChatAgent,
  useChatTemplates,
  useDeleteChatAgent,
  useUpdateChatAgent,
} from "@dashboard/hooks";
import type { ChatAgent } from "@dashboard/types";
import AgentNotFound from "@/app/(site)/(app)/dashboard/agents/[id]/not-found";
import { TelegramConnect } from "../../../../_components/telegram-connect/telegram-connect";
import { TextInstructionFields } from "../../../../_components/text-instruction-fields";
import { getAgentsHref } from "../../../../_lib/agent-type";
import {
  CHAT_AGENT_NAME_MAX_LENGTH,
  buildChatAgentEditSchema,
  toChatAgentEditInput,
  type ChatAgentEditFormData,
} from "../../../../_lib/chat-agent-schema";
import { useUnfilledPlaceholders } from "../../../../_lib/use-unfilled-placeholders";
import { BookingAgentSelect } from "./booking-agent-select";

interface EditTextAgentProps {
  agentId: string;
}

const toFormValues = (agent: ChatAgent): ChatAgentEditFormData => ({
  name: agent.name,
  template: agent.template,
  instructions: agent.instructions,
  firstMessage: agent.first_message,
  bookingAgentId: agent.booking_agent_id,
});

const EditTextAgentForm = ({ agent }: { agent: ChatAgent }) => {
  const t = useTranslations("textAgents");
  const tSchema = useTranslations("textAgents.validation");
  const tValidation = useTranslations("validation");
  const tCommon = useTranslations("common");
  const showApiError = useApiErrorToast();
  const router = useRouter();
  const { data: templateData } = useChatTemplates();
  const updateAgent = useUpdateChatAgent();
  const deleteAgent = useDeleteChatAgent();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const schema = useMemo(
    () => buildChatAgentEditSchema(tSchema, tValidation),
    [tSchema, tValidation]
  );
  const form = useForm<ChatAgentEditFormData>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(agent),
    mode: "onChange",
  });
  const {
    register,
    setValue,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = form;
  const values = watch();
  const unfilledPlaceholders = useUnfilledPlaceholders([values.instructions, values.firstMessage]);
  const ensureAgentId = useCallback(() => Promise.resolve(agent.id), [agent.id]);

  const onSubmit = handleSubmit((data) => {
    updateAgent.mutate(
      { id: agent.id, ...toChatAgentEditInput(data) },
      {
        onSuccess: () => {
          toast.success(tCommon("status.saved"));
          router.push(getAgentsHref("text"));
        },
        onError: (error) => showApiError(error, "chat"),
      }
    );
  });

  const handleDelete = (): void => {
    deleteAgent.mutate(agent.id, {
      onSuccess: ({ hint }) => {
        toast.success(t(hint ? "edit.deletedBusiness" : "edit.deleted"));
        router.push(getAgentsHref("text"));
      },
      onError: (error) => showApiError(error, "chat"),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHead word={t("headWord")} title={t("edit.title")} description={agent.name} tone="b" />
      <form onSubmit={onSubmit} noValidate className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <Card className="space-y-6 p-6">
          <div className="space-y-2">
            <Label htmlFor="text-agent-name">{t("nameLabel")}</Label>
            <Input
              id="text-agent-name"
              maxLength={templateData?.name_max ?? CHAT_AGENT_NAME_MAX_LENGTH}
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>
          <TelegramConnect agentId={agent.id} canConnect ensureAgentId={ensureAgentId} />
          <TextInstructionFields
            values={values}
            instructionsError={errors.instructions?.message}
            firstMessageError={errors.firstMessage?.message}
            onChange={(next) => {
              const options = { shouldValidate: true, shouldDirty: true };
              setValue("template", next.template, options);
              setValue("instructions", next.instructions, options);
              setValue("firstMessage", next.firstMessage, options);
            }}
          />
          <BookingAgentSelect
            value={values.bookingAgentId}
            onChange={(next) => setValue("bookingAgentId", next, { shouldDirty: true })}
          />
        </Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            className="text-destructive"
            onClick={() => setIsDeleteOpen(true)}
          >
            <Trash2 aria-hidden="true" />
            {t("edit.delete")}
          </Button>
          <div className="flex items-center gap-3">
            <Link className={buttonVariants({ variant: "outline" })} href={getAgentsHref("text")}>
              {tCommon("actions.cancel")}
            </Link>
            <Button
              type="submit"
              disabled={updateAgent.isPending || !isValid || unfilledPlaceholders > 0}
            >
              {updateAgent.isPending ? tCommon("status.saving") : tCommon("actions.saveChanges")}
            </Button>
          </div>
        </div>
      </form>
      <ConfirmDialog
        open={isDeleteOpen}
        title={t("edit.deleteDialog.title")}
        description={t("edit.deleteDialog.description")}
        confirmLabel={tCommon("actions.delete")}
        isDestructive
        isPending={deleteAgent.isPending}
        onConfirm={handleDelete}
        onOpenChange={setIsDeleteOpen}
      />
    </div>
  );
};

export const EditTextAgent = ({ agentId }: EditTextAgentProps) => {
  const { data: agent, isLoading } = useChatAgent(agentId);

  if (isLoading) return <PageLoading />;
  if (!agent) return <AgentNotFound />;

  return <EditTextAgentForm key={agent.id} agent={agent} />;
};
