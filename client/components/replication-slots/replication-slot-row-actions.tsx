import { useState } from "react"
import { EllipsisVerticalIcon, EyeIcon, Trash2Icon } from "lucide-react"

import type { ReplicationSlotInfo } from "@/data/replication-slots"
import { DropReplicationSlotDialog } from "@/components/replication-slots/drop-replication-slot-dialog"
import { ViewReplicationSlotDrawer } from "@/components/replication-slots/view-replication-slot-drawer"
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

type RowAction = "view" | "delete"

export function ReplicationSlotRowActions({
  slot,
}: {
  slot: ReplicationSlotInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for replication slot ${slot.name}`}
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
              View slot
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete slot…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewReplicationSlotDrawer
        slot={slot}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <DropReplicationSlotDialog
        slot={slot}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
