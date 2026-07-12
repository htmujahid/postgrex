import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { EventTriggerInfo } from "@/data/event-triggers"
import { AlterEventTriggerDrawer } from "@/components/event-triggers/alter-event-trigger-drawer"
import { DropEventTriggerDialog } from "@/components/event-triggers/drop-event-trigger-dialog"
import { ViewEventTriggerDrawer } from "@/components/event-triggers/view-event-trigger-drawer"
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

export function EventTriggerRowActions({
  trigger,
}: {
  trigger: EventTriggerInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for event trigger ${trigger.name}`}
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
              View event trigger
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter event trigger…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete event trigger…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewEventTriggerDrawer
        trigger={trigger}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterEventTriggerDrawer
        trigger={trigger}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropEventTriggerDialog
        trigger={trigger}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
