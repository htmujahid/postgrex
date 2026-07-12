import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { ExtensionInfo } from "@/data/extensions"
import { AlterExtensionDrawer } from "@/components/extensions/alter-extension-drawer"
import { DropExtensionDialog } from "@/components/extensions/drop-extension-dialog"
import { ViewExtensionDrawer } from "@/components/extensions/view-extension-drawer"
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

export function ExtensionRowActions({
  extension,
}: {
  extension: ExtensionInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for extension ${extension.name}`}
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
              View extension
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter extension…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete extension…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewExtensionDrawer
        extension={extension}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterExtensionDrawer
        extension={extension}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropExtensionDialog
        extension={extension}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
