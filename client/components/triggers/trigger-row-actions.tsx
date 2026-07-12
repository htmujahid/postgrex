import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { TriggerInfo } from "@/data/triggers"
import { AlterTriggerDrawer } from "@/components/triggers/alter-trigger-drawer"
import { DropTriggerDialog } from "@/components/triggers/drop-trigger-dialog"
import { ViewTriggerDrawer } from "@/components/triggers/view-trigger-drawer"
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

export function TriggerRowActions({ trigger }: { trigger: TriggerInfo }) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for trigger ${trigger.name} on ${trigger.schema}.${trigger.table}`}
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
              View trigger
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter trigger…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete trigger…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewTriggerDrawer
        trigger={trigger}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterTriggerDrawer
        trigger={trigger}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropTriggerDialog
        trigger={trigger}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
