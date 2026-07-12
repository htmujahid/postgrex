import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { TablespaceInfo } from "@/data/tablespaces"
import { AlterTablespaceDrawer } from "@/components/tablespaces/alter-tablespace-drawer"
import { DropTablespaceDialog } from "@/components/tablespaces/drop-tablespace-dialog"
import { ViewTablespaceDrawer } from "@/components/tablespaces/view-tablespace-drawer"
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

export function TablespaceRowActions({
  tablespace,
}: {
  tablespace: TablespaceInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for tablespace ${tablespace.name}`}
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
              View tablespace
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter tablespace…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={tablespace.isSystem}
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete tablespace…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewTablespaceDrawer
        tablespace={tablespace}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterTablespaceDrawer
        tablespace={tablespace}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropTablespaceDialog
        tablespace={tablespace}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
