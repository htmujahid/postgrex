import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { OperatorFamilyInfo } from "@/data/operator-families"
import { AlterOperatorFamilyDrawer } from "@/components/operator-families/alter-operator-family-drawer"
import { DropOperatorFamilyDialog } from "@/components/operator-families/drop-operator-family-dialog"
import { ViewOperatorFamilyDrawer } from "@/components/operator-families/view-operator-family-drawer"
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

export function OperatorFamilyRowActions({
  family,
}: {
  family: OperatorFamilyInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for operator family ${family.schema}.${family.name}`}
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
              View operator family
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter operator family…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete operator family…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewOperatorFamilyDrawer
        family={family}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterOperatorFamilyDrawer
        family={family}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropOperatorFamilyDialog
        family={family}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
