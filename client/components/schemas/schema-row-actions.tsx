import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { SchemaInfo } from "@/data/schemas"
import { AlterSchemaDrawer } from "@/components/schemas/alter-schema-drawer"
import { DropSchemaDialog } from "@/components/schemas/drop-schema-dialog"
import { ViewSchemaDrawer } from "@/components/schemas/view-schema-drawer"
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

export function SchemaRowActions({ schema }: { schema: SchemaInfo }) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for schema ${schema.name}`}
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
              View schema
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter schema…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete schema…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewSchemaDrawer
        schema={schema}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterSchemaDrawer
        schema={schema}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropSchemaDialog
        schema={schema}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
