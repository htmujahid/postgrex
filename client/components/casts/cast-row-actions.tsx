import { useState } from "react"
import { EllipsisVerticalIcon, EyeIcon, Trash2Icon } from "lucide-react"

import type { CastInfo } from "@/data/casts"
import { DropCastDialog } from "@/components/casts/drop-cast-dialog"
import { ViewCastDrawer } from "@/components/casts/view-cast-drawer"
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

export function CastRowActions({ cast }: { cast: CastInfo }) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for cast ${cast.source} to ${cast.target}`}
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
              View cast
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete cast…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewCastDrawer
        cast={cast}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <DropCastDialog
        cast={cast}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
