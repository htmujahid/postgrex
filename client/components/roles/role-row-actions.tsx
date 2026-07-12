import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { RoleInfo } from "@/data/roles"
import { AlterRoleDrawer } from "@/components/roles/alter-role-drawer"
import { DropRoleDialog } from "@/components/roles/drop-role-dialog"
import { ViewRoleDrawer } from "@/components/roles/view-role-drawer"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type RowAction = "view" | "edit" | "delete"

export function RoleRowActions({ role }: { role: RoleInfo }) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for role ${role.name}`}
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setAction("view")}>
              <EyeIcon />
              View role
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter role…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={role.isCurrent}
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete role…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewRoleDrawer
        role={role}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterRoleDrawer
        role={role}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropRoleDialog
        role={role}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
