import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { DatabaseInfo } from "@/data/databases"
import { AlterDatabaseDrawer } from "@/components/databases/alter-database-drawer"
import { DropDatabaseDialog } from "@/components/databases/drop-database-dialog"
import { ViewDatabaseDrawer } from "@/components/databases/view-database-drawer"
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

export function DatabaseRowActions({ database }: { database: DatabaseInfo }) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for database ${database.name}`}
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
              View database
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter database…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={database.isCurrent}
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete database…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewDatabaseDrawer
        database={database}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterDatabaseDrawer
        database={database}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropDatabaseDialog
        database={database}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
