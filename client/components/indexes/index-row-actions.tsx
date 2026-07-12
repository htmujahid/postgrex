import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { IndexInfo } from "@/data/indexes"
import { AlterIndexDrawer } from "@/components/indexes/alter-index-drawer"
import { DropIndexDialog } from "@/components/indexes/drop-index-dialog"
import { ViewIndexDrawer } from "@/components/indexes/view-index-drawer"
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

export function IndexRowActions({ index }: { index: IndexInfo }) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for index ${index.schema}.${index.name}`}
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
              View index
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter index…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={index.primary}
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete index…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewIndexDrawer
        index={index}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterIndexDrawer
        index={index}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropIndexDialog
        index={index}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
