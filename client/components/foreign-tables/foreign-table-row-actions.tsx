import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { ForeignTableInfo } from "@/data/foreign-tables"
import { AlterForeignTableDrawer } from "@/components/foreign-tables/alter-foreign-table-drawer"
import { DropForeignTableDialog } from "@/components/foreign-tables/drop-foreign-table-dialog"
import { ViewForeignTableDrawer } from "@/components/foreign-tables/view-foreign-table-drawer"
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

export function ForeignTableRowActions({
  foreignTable,
}: {
  foreignTable: ForeignTableInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for foreign table ${foreignTable.schema}.${foreignTable.name}`}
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
              View foreign table
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter foreign table…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete foreign table…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewForeignTableDrawer
        foreignTable={foreignTable}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterForeignTableDrawer
        foreignTable={foreignTable}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropForeignTableDialog
        foreignTable={foreignTable}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
