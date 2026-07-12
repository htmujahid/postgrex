import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { ForeignServerInfo } from "@/data/foreign-servers"
import { AlterForeignServerDrawer } from "@/components/foreign-servers/alter-foreign-server-drawer"
import { DropForeignServerDialog } from "@/components/foreign-servers/drop-foreign-server-dialog"
import { ViewForeignServerDrawer } from "@/components/foreign-servers/view-foreign-server-drawer"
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

export function ForeignServerRowActions({
  server,
}: {
  server: ForeignServerInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for foreign server ${server.name}`}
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
              View server
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter server…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete server…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewForeignServerDrawer
        server={server}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterForeignServerDrawer
        server={server}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropForeignServerDialog
        server={server}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
