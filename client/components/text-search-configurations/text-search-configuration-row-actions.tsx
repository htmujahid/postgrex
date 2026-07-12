import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { TextSearchConfigurationInfo } from "@/data/text-search-configurations"
import { AlterTextSearchConfigurationDrawer } from "@/components/text-search-configurations/alter-text-search-configuration-drawer"
import { DropTextSearchConfigurationDialog } from "@/components/text-search-configurations/drop-text-search-configuration-dialog"
import { ViewTextSearchConfigurationDrawer } from "@/components/text-search-configurations/view-text-search-configuration-drawer"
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

export function TextSearchConfigurationRowActions({
  configuration,
}: {
  configuration: TextSearchConfigurationInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for text search configuration ${configuration.schema}.${configuration.name}`}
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
              View configuration
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter configuration…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete configuration…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewTextSearchConfigurationDrawer
        configuration={configuration}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterTextSearchConfigurationDrawer
        configuration={configuration}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropTextSearchConfigurationDialog
        configuration={configuration}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
