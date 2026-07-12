import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  RefreshCwIcon,
  Trash2Icon,
} from "lucide-react"

import type { MaterializedViewInfo } from "@/data/materialized-views"
import { AlterMaterializedViewDrawer } from "@/components/materialized-views/alter-materialized-view-drawer"
import { DropMaterializedViewDialog } from "@/components/materialized-views/drop-materialized-view-dialog"
import { RefreshMaterializedViewDialog } from "@/components/materialized-views/refresh-materialized-view-dialog"
import { ViewMaterializedViewDrawer } from "@/components/materialized-views/view-materialized-view-drawer"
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

type RowAction = "view" | "refresh" | "edit" | "delete"

export function MaterializedViewRowActions({
  view,
}: {
  view: MaterializedViewInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for materialized view ${view.schema}.${view.name}`}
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
              View materialized view
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("refresh")}>
              <RefreshCwIcon />
              Refresh…
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter materialized view…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete materialized view…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewMaterializedViewDrawer
        view={view}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <RefreshMaterializedViewDialog
        view={view}
        open={action === "refresh"}
        onOpenChange={openFor("refresh")}
      />
      <AlterMaterializedViewDrawer
        view={view}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropMaterializedViewDialog
        view={view}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
