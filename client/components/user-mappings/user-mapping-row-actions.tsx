import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { UserMappingInfo } from "@/data/user-mappings"
import { AlterUserMappingDrawer } from "@/components/user-mappings/alter-user-mapping-drawer"
import { DropUserMappingDialog } from "@/components/user-mappings/drop-user-mapping-dialog"
import { ViewUserMappingDrawer } from "@/components/user-mappings/view-user-mapping-drawer"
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

export function UserMappingRowActions({
  mapping,
}: {
  mapping: UserMappingInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for user mapping ${mapping.user} on ${mapping.server}`}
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
              View user mapping
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter user mapping…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete user mapping…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewUserMappingDrawer
        mapping={mapping}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterUserMappingDrawer
        mapping={mapping}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropUserMappingDialog
        mapping={mapping}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
