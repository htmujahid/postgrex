import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { SequenceInfo } from "@/data/sequences"
import { AlterSequenceDrawer } from "@/components/sequences/alter-sequence-drawer"
import { DropSequenceDialog } from "@/components/sequences/drop-sequence-dialog"
import { ViewSequenceDrawer } from "@/components/sequences/view-sequence-drawer"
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

export function SequenceRowActions({ sequence }: { sequence: SequenceInfo }) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for sequence ${sequence.schema}.${sequence.name}`}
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
              View sequence
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter sequence…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete sequence…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewSequenceDrawer
        sequence={sequence}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterSequenceDrawer
        sequence={sequence}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropSequenceDialog
        sequence={sequence}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
