import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { OperatorClassInfo } from "@/data/operator-classes"
import { AlterOperatorClassDrawer } from "@/components/operator-classes/alter-operator-class-drawer"
import { DropOperatorClassDialog } from "@/components/operator-classes/drop-operator-class-dialog"
import { ViewOperatorClassDrawer } from "@/components/operator-classes/view-operator-class-drawer"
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

export function OperatorClassRowActions({
  operatorClass,
}: {
  operatorClass: OperatorClassInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for operator class ${operatorClass.schema}.${operatorClass.name}`}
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
              View operator class
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter operator class…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete operator class…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewOperatorClassDrawer
        operatorClass={operatorClass}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterOperatorClassDrawer
        operatorClass={operatorClass}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropOperatorClassDialog
        operatorClass={operatorClass}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
