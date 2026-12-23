"use client";

import { useState, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  Avatar,
  AvatarFallback,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Label,
  Badge,
} from "@/components/ui";
import { useApiErrorToast } from "@/lib/hooks";
import {
  useTeam,
  useInviteTeamMember,
  useUpdateTeamMemberRole,
  useRemoveTeamMember,
} from "@dashboard/hooks";
import { SettingsSection } from "./settings-section";
import type { TeamRole } from "@dashboard/types";

const ASSIGNABLE_ROLES = ["admin", "viewer"] as const satisfies readonly TeamRole[];

export const Team = () => {
  const t = useTranslations("settings.team");
  const tActions = useTranslations("common.actions");
  const tFields = useTranslations("common.fields");
  const showApiError = useApiErrorToast();
  const { data: members = [] } = useTeam();

  const inviteMember = useInviteTeamMember();
  const updateRole = useUpdateTeamMemberRole();
  const removeMember = useRemoveTeamMember();

  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "viewer">("viewer");

  const handleInvite = useCallback(() => {
    inviteMember.mutate(
      { email: inviteEmail, name: inviteName || undefined, role: inviteRole },
      {
        onSuccess: () => {
          toast.success(t("invite.sent"));
          setShowInviteDialog(false);
          setInviteEmail("");
          setInviteName("");
        },
        onError: (err) => showApiError(err, "team"),
      }
    );
  }, [inviteMember, inviteEmail, inviteName, inviteRole, t, showApiError]);

  const handleRoleChange = useCallback(
    (id: number, role: "admin" | "viewer") => {
      updateRole.mutate(
        { id, role },
        {
          onSuccess: () => toast.success(t("roleUpdated")),
          onError: (err) => showApiError(err, "team"),
        }
      );
    },
    [updateRole, t, showApiError]
  );

  const handleRemove = useCallback(
    (id: number) => {
      removeMember.mutate(id, {
        onSuccess: () => toast.success(t("memberRemoved")),
        onError: (err) => showApiError(err, "team"),
      });
    },
    [removeMember, t, showApiError]
  );

  return (
    <SettingsSection
      title={t("title")}
      description={t("description")}
      action={
        <Button variant="outline" size="sm" onClick={() => setShowInviteDialog(true)}>
          <Plus aria-hidden="true" />
          {t("addUser")}
        </Button>
      }
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("fields.user")}</TableHead>
            <TableHead>{t("fields.email")}</TableHead>
            <TableHead>{t("fields.role")}</TableHead>
            <TableHead className="w-10">
              <span className="sr-only">{tFields("actions")}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs font-medium">
                      {(member.name || member.email).slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{member.name || member.email}</span>
                  {member.role === "owner" && <Badge variant="secondary">{t("you")}</Badge>}
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">{member.email}</TableCell>
              <TableCell>
                {member.role === "owner" ? (
                  <span className="text-sm">{t("roles.owner")}</span>
                ) : (
                  <Select
                    value={member.role}
                    onValueChange={(val) => handleRoleChange(member.id, val as "admin" | "viewer")}
                  >
                    <SelectTrigger className="w-auto text-sm">
                      <SelectValue>{t(`roles.${member.role}`)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {ASSIGNABLE_ROLES.map((role) => (
                        <SelectItem key={role} value={role}>
                          {t(`roles.${role}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </TableCell>
              <TableCell>
                {member.role !== "owner" && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-destructive"
                    onClick={() => handleRemove(member.id)}
                    aria-label={tActions("delete")}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="text-muted-foreground text-xs">{t("adminHint")}</p>
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("invite.title")}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-2">
              <Label>{t("fields.email")}</Label>
              <Input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="user@example.com"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>{t("invite.nameLabel")}</Label>
              <Input
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder={tFields("name")}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>{t("fields.role")}</Label>
              <Select
                value={inviteRole}
                onValueChange={(val) => setInviteRole(val as "admin" | "viewer")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>{t(`roles.${inviteRole}`)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {ASSIGNABLE_ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {t(`roles.${role}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInviteDialog(false)}>
              {tActions("cancel")}
            </Button>
            <Button onClick={handleInvite} disabled={!inviteEmail || inviteMember.isPending}>
              {inviteMember.isPending ? t("invite.submitting") : t("invite.submit")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SettingsSection>
  );
};
