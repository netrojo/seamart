"use client";

import { useState } from "react";
import { Settings2 } from "lucide-react";

import { UserEditSheet } from "@/components/admin/user-edit-sheet";
import { useLocale } from "@/components/i18n/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AdminUserRow } from "@/types";

function StatusPill({ active, isSelf }: { active: boolean; isSelf: boolean }) {
  const { t } = useLocale();
  return (
    <Badge variant={active ? "success" : "secondary"} className={cn(!active && "text-muted-foreground")}>
      {isSelf ? t("admin.activeYou") : active ? t("admin.active") : t("admin.inactive")}
    </Badge>
  );
}

export function UsersTable({
  users,
  sessionUserId,
}: {
  users: AdminUserRow[];
  sessionUserId: string | null;
}) {
  const { t, locale } = useLocale();
  const [selected, setSelected] = useState<AdminUserRow | null>(null);

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("admin.customer")}</TableHead>
            <TableHead>{t("admin.role")}</TableHead>
            <TableHead>{t("admin.status")}</TableHead>
            <TableHead>{t("admin.joined")}</TableHead>
            <TableHead className="text-center">{t("admin.orders")}</TableHead>
            <TableHead className="text-end">{t("admin.lifetimeSpend")}</TableHead>
            <TableHead className="w-24 text-end" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => {
            const isSelf = user.id === sessionUserId;
            return (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="bg-secondary text-secondary-foreground flex size-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-1 font-medium">
                        {user.name}
                        {isSelf && (
                          <span className="text-muted-foreground font-normal">{t("admin.you")}</span>
                        )}
                      </p>
                      <p className="text-muted-foreground line-clamp-1 text-xs">{user.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
                    {user.role === "ADMIN" ? t("admin.adminRole") : t("admin.customerRole")}
                  </Badge>
                </TableCell>
                <TableCell>
                  <StatusPill active={user.isActive} isSelf={isSelf} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(user.createdAt)}
                </TableCell>
                <TableCell className="text-center">
                  <span className="text-sm font-semibold tabular-nums">{user.orderCount}</span>
                </TableCell>
                <TableCell className="text-end font-medium">
                  {user.role === "ADMIN" ? "—" : formatPrice(user.lifetimeSpend, locale)}
                </TableCell>
                <TableCell className="text-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelected(user)}
                    aria-label={t("admin.manageUser", { name: user.name })}
                  >
                    <Settings2 className="size-4" />
                    {t("admin.manage")}
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {selected && (
        <UserEditSheet
          key={selected.id}
          user={selected}
          isSelf={selected.id === sessionUserId}
          open
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
        />
      )}
    </>
  );
}