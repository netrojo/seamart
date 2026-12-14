"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { useLocale } from "@/components/i18n/locale-provider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AdminUserRow } from "@/types";

const ROLES = ["ADMIN", "CUSTOMER"] as const;

export function UserEditSheet({
  user,
  isSelf,
  open,
  onOpenChange,
}: {
  user: AdminUserRow;
  isSelf: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useLocale();
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState<(typeof ROLES)[number]>(user.role);
  const [isActive, setIsActive] = useState(user.isActive);
  const [isPending, startTransition] = useTransition();

  const [resetOpen, setResetOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [resetPending, setResetPending] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);

  const savePatch = (patch: { name: string; role: typeof role; isActive: boolean }) => {
    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/users/${user.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          toast.error(data.error ?? t("admin.failedSaveChanges"));
          return;
        }

        toast.success(t("admin.userUpdated"));
        onOpenChange(false);
        router.refresh();
      } catch {
        toast.error(t("admin.saveChangesError"));
      }
    });
  };

  const handleSave = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      toast.error(t("admin.nameTooShort"));
      return;
    }
    if (role !== user.role) {
      if (isSelf && role !== "ADMIN") {
        toast.error(t("admin.cannotDemoteSelf"));
        return;
      }
      if (!isSelf && !isActive && role === "ADMIN") {
        toast.error(t("admin.adminMustBeActive"));
        return;
      }
    }
    savePatch({ name: trimmed, role, isActive });
  };

  const handleResetPassword = () => {
    if (newPassword.length < 8) {
      toast.error(t("admin.passwordTooShort"));
      return;
    }
    setResetPending(true);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/users/${user.id}/reset-password`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: newPassword }),
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          toast.error(data.error ?? t("admin.failedResetPassword"));
          return;
        }

        toast.success(t("admin.passwordReset"));
        setResetOpen(false);
        setNewPassword("");
        router.refresh();
      } catch {
        toast.error(t("admin.resetPasswordError"));
      } finally {
        setResetPending(false);
      }
    });
  };

  const handleDelete = () => {
    setDeletePending(true);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          toast.error(data.error ?? t("admin.failedDeleteUser"));
          return;
        }

        toast.success(t("admin.userDeleted"));
        setDeleteOpen(false);
        onOpenChange(false);
        router.refresh();
      } catch {
        toast.error(t("admin.deleteUserError"));
      } finally {
        setDeletePending(false);
      }
    });
  };

  const lockedFields = isSelf;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b p-6 pb-5">
          <div className="flex items-start justify-between gap-3">
            <SheetTitle className="font-display text-lg tracking-tight">
              {user.name}
            </SheetTitle>
            <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
              {user.role === "ADMIN" ? t("admin.adminRole") : t("admin.customerRole")}
            </Badge>
          </div>
          <SheetDescription className="text-start">
            {user.email} · {t("admin.joinedDate", { date: formatDate(user.createdAt) })} ·{" "}
            {t("admin.orderCountLabel", { count: user.orderCount })}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {lockedFields && (
            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" />
              <p>{t("admin.yourAccountNotice")}</p>
            </div>
          )}

          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="edit-user-name">{t("admin.name")}</Label>
              <Input
                id="edit-user-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-user-role">{t("admin.role")}</Label>
              <Select
                value={role}
                onValueChange={(v) => setRole(v as (typeof ROLES)[number])}
                disabled={lockedFields}
              >
                <SelectTrigger id="edit-user-role" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CUSTOMER">{t("admin.customerRole")}</SelectItem>
                  <SelectItem value="ADMIN">{t("admin.adminRole")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <label
              className={cn(
                "flex items-center justify-between gap-3 rounded-lg border p-3.5",
                lockedFields && "opacity-60",
              )}
            >
              <span className="space-y-0.5">
                <span className="block text-sm font-medium">{t("admin.accountActive")}</span>
                <span className="text-muted-foreground block text-xs">
                  {t("admin.inactiveCannotSignIn")}
                </span>
              </span>
              <input
                type="checkbox"
                checked={isActive}
                disabled={lockedFields}
                onChange={(e) => setIsActive(e.target.checked)}
                className="size-4 accent-[--primary]"
              />
            </label>
          </div>

          <div className="border-border space-y-4 border-t pt-6">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">{t("admin.resetPassword")}</p>
                <p className="text-muted-foreground text-xs">
                  {t("admin.resetPasswordHint")}
                </p>
              </div>
              <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
                <AlertDialogTrigger asChild>
                  <Button type="button" variant="outline" size="sm">
                    {t("admin.reset")}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {t("admin.resetPasswordConfirm", { name: user.name })}
                    </AlertDialogTitle>
                    <AlertDialogDescription asChild>
                      <div className="space-y-3">
                        <p>{t("admin.resetPasswordDescription")}</p>
                        <label className="block space-y-1.5">
                          <span className="text-sm font-medium">{t("admin.newPassword")}</span>
                          <Input
                            type="password"
                            autoComplete="new-password"
                            placeholder={t("admin.passwordMinPlaceholder")}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                          />
                        </label>
                      </div>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleResetPassword}
                      disabled={resetPending}
                    >
                      {resetPending && <Loader2 className="animate-spin" />}
                      {t("admin.resetPassword")}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          <div className="border-border border-t pt-6">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-destructive">{t("admin.deleteUser")}</p>
                <p className="text-muted-foreground text-xs">
                  {t("admin.deleteUserHint")}
                </p>
              </div>
              <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-destructive/40 text-destructive hover:bg-destructive/10"
                    disabled={isSelf}
                  >
                    <Trash2 className="size-4" />
                    {t("common.delete")}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {t("admin.deleteUserConfirm", { name: user.name })}
                      {isSelf && t("admin.yourAccount")}?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("admin.deleteUserDescription")}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      disabled={deletePending}
                      className="bg-destructive text-white hover:bg-destructive/90"
                    >
                      {deletePending && <Loader2 className="animate-spin" />}
                      {t("common.delete")}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>

        <SheetFooter className="border-border border-t bg-card/50 p-6">
          <div className="flex w-full gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="button" className="flex-1" onClick={handleSave} disabled={isPending}>
              {isPending && <Loader2 className="animate-spin" />}
              {t("common.save")}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}