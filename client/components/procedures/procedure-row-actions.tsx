import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { ProcedureInfo } from "@/data/procedures"
import { AlterProcedureDrawer } from "@/components/procedures/alter-procedure-drawer"
import { DropProcedureDialog } from "@/components/procedures/drop-procedure-dialog"
import { ViewProcedureDrawer } from "@/components/procedures/view-procedure-drawer"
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

export function ProcedureRowActions({
  procedure,
}: {
  procedure: ProcedureInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for procedure ${procedure.schema}.${procedure.name}`}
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
              View procedure
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter procedure…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete procedure…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewProcedureDrawer
        procedure={procedure}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterProcedureDrawer
        procedure={procedure}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropProcedureDialog
        procedure={procedure}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
