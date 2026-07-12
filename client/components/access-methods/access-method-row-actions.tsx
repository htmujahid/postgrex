import { useState } from "react"
import { EllipsisVerticalIcon, EyeIcon, Trash2Icon } from "lucide-react"

import type { AccessMethodInfo } from "@/data/access-methods"
import { DropAccessMethodDialog } from "@/components/access-methods/drop-access-method-dialog"
import { ViewAccessMethodDrawer } from "@/components/access-methods/view-access-method-drawer"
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

export function AccessMethodRowActions({
  accessMethod,
}: {
  accessMethod: AccessMethodInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for access method ${accessMethod.name}`}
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
              View access method
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={accessMethod.isSystem}
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete access method…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewAccessMethodDrawer
        accessMethod={accessMethod}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <DropAccessMethodDialog
        accessMethod={accessMethod}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
