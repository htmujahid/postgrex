import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { StatisticsObjectInfo } from "@/data/statistics-objects"
import { AlterStatisticsObjectDrawer } from "@/components/statistics-objects/alter-statistics-object-drawer"
import { DropStatisticsObjectDialog } from "@/components/statistics-objects/drop-statistics-object-dialog"
import { ViewStatisticsObjectDrawer } from "@/components/statistics-objects/view-statistics-object-drawer"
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

export function StatisticsObjectRowActions({
  statisticsObject,
}: {
  statisticsObject: StatisticsObjectInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for statistics object ${statisticsObject.schema}.${statisticsObject.name}`}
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
              View statistics
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter statistics…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete statistics…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewStatisticsObjectDrawer
        statisticsObject={statisticsObject}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterStatisticsObjectDrawer
        statisticsObject={statisticsObject}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropStatisticsObjectDialog
        statisticsObject={statisticsObject}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
