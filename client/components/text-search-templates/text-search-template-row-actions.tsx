import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { TextSearchTemplateInfo } from "@/data/text-search-templates"
import { AlterTextSearchTemplateDrawer } from "@/components/text-search-templates/alter-text-search-template-drawer"
import { DropTextSearchTemplateDialog } from "@/components/text-search-templates/drop-text-search-template-dialog"
import { ViewTextSearchTemplateDrawer } from "@/components/text-search-templates/view-text-search-template-drawer"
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

export function TextSearchTemplateRowActions({
  template,
}: {
  template: TextSearchTemplateInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for text search template ${template.schema}.${template.name}`}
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
              View template
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter template…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete template…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewTextSearchTemplateDrawer
        template={template}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterTextSearchTemplateDrawer
        template={template}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropTextSearchTemplateDialog
        template={template}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
