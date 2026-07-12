import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { ConversionInfo } from "@/data/conversions"
import { AlterConversionDrawer } from "@/components/conversions/alter-conversion-drawer"
import { DropConversionDialog } from "@/components/conversions/drop-conversion-dialog"
import { ViewConversionDrawer } from "@/components/conversions/view-conversion-drawer"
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

export function ConversionRowActions({
  conversion,
}: {
  conversion: ConversionInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for conversion ${conversion.schema}.${conversion.name}`}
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
              View conversion
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter conversion…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete conversion…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewConversionDrawer
        conversion={conversion}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterConversionDrawer
        conversion={conversion}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropConversionDialog
        conversion={conversion}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
