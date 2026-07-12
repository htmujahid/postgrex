import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { ForeignDataWrapperInfo } from "@/data/foreign-data-wrappers"
import { AlterForeignDataWrapperDrawer } from "@/components/foreign-data-wrappers/alter-foreign-data-wrapper-drawer"
import { DropForeignDataWrapperDialog } from "@/components/foreign-data-wrappers/drop-foreign-data-wrapper-dialog"
import { ViewForeignDataWrapperDrawer } from "@/components/foreign-data-wrappers/view-foreign-data-wrapper-drawer"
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

export function ForeignDataWrapperRowActions({
  wrapper,
}: {
  wrapper: ForeignDataWrapperInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for foreign data wrapper ${wrapper.name}`}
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
              View wrapper
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter wrapper…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete wrapper…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewForeignDataWrapperDrawer
        wrapper={wrapper}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterForeignDataWrapperDrawer
        wrapper={wrapper}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropForeignDataWrapperDialog
        wrapper={wrapper}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
