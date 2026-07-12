import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { TextSearchParserInfo } from "@/data/text-search-parsers"
import { AlterTextSearchParserDrawer } from "@/components/text-search-parsers/alter-text-search-parser-drawer"
import { DropTextSearchParserDialog } from "@/components/text-search-parsers/drop-text-search-parser-dialog"
import { ViewTextSearchParserDrawer } from "@/components/text-search-parsers/view-text-search-parser-drawer"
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

export function TextSearchParserRowActions({
  parser,
}: {
  parser: TextSearchParserInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for text search parser ${parser.schema}.${parser.name}`}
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
              View parser
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter parser…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete parser…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewTextSearchParserDrawer
        parser={parser}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterTextSearchParserDrawer
        parser={parser}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropTextSearchParserDialog
        parser={parser}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
