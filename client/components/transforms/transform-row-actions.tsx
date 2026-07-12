import { useState } from "react"
import { EllipsisVerticalIcon, EyeIcon, Trash2Icon } from "lucide-react"

import type { TransformInfo } from "@/data/transforms"
import { DropTransformDialog } from "@/components/transforms/drop-transform-dialog"
import { ViewTransformDrawer } from "@/components/transforms/view-transform-drawer"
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

type RowAction = "view" | "delete"

export function TransformRowActions({
  transform,
}: {
  transform: TransformInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for transform ${transform.type} in ${transform.language}`}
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
              View transform
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete transform…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewTransformDrawer
        transform={transform}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <DropTransformDialog
        transform={transform}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
