import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { AggregateInfo } from "@/data/aggregates"
import { AlterAggregateDrawer } from "@/components/aggregates/alter-aggregate-drawer"
import { DropAggregateDialog } from "@/components/aggregates/drop-aggregate-dialog"
import { ViewAggregateDrawer } from "@/components/aggregates/view-aggregate-drawer"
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

export function AggregateRowActions({
  aggregate,
}: {
  aggregate: AggregateInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for aggregate ${aggregate.schema}.${aggregate.name}`}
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
              View aggregate
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter aggregate…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete aggregate…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewAggregateDrawer
        aggregate={aggregate}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterAggregateDrawer
        aggregate={aggregate}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropAggregateDialog
        aggregate={aggregate}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
