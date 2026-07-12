import { useState } from "react"
import { EllipsisVerticalIcon, OctagonXIcon, XIcon } from "lucide-react"

import type { ActivityInfo } from "@/data/activity"
import { CancelQueryDialog } from "@/components/activity/cancel-query-dialog"
import { TerminateBackendDialog } from "@/components/activity/terminate-backend-dialog"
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

type RowAction = "cancel" | "terminate"

export function ActivityRowActions({ session }: { session: ActivityInfo }) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for backend ${session.pid}`}
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              disabled={!session.query || session.state !== "active"}
              onClick={() => setAction("cancel")}
            >
              <XIcon />
              Cancel query…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("terminate")}
            >
              <OctagonXIcon />
              Terminate backend…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <CancelQueryDialog
        session={session}
        open={action === "cancel"}
        onOpenChange={openFor("cancel")}
      />
      <TerminateBackendDialog
        session={session}
        open={action === "terminate"}
        onOpenChange={openFor("terminate")}
      />
    </>
  )
}
