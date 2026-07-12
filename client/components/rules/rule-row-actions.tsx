import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { RuleInfo } from "@/data/rules"
import { AlterRuleDrawer } from "@/components/rules/alter-rule-drawer"
import { DropRuleDialog } from "@/components/rules/drop-rule-dialog"
import { ViewRuleDrawer } from "@/components/rules/view-rule-drawer"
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

export function RuleRowActions({ rule }: { rule: RuleInfo }) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for rule ${rule.name} on ${rule.schema}.${rule.table}`}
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
              View rule
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter rule…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete rule…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewRuleDrawer
        rule={rule}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterRuleDrawer
        rule={rule}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropRuleDialog
        rule={rule}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
