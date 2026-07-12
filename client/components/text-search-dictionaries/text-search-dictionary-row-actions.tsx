import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { TextSearchDictionaryInfo } from "@/data/text-search-dictionaries"
import { AlterTextSearchDictionaryDrawer } from "@/components/text-search-dictionaries/alter-text-search-dictionary-drawer"
import { DropTextSearchDictionaryDialog } from "@/components/text-search-dictionaries/drop-text-search-dictionary-dialog"
import { ViewTextSearchDictionaryDrawer } from "@/components/text-search-dictionaries/view-text-search-dictionary-drawer"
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

export function TextSearchDictionaryRowActions({
  dictionary,
}: {
  dictionary: TextSearchDictionaryInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for text search dictionary ${dictionary.schema}.${dictionary.name}`}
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
              View dictionary
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter dictionary…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete dictionary…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewTextSearchDictionaryDrawer
        dictionary={dictionary}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterTextSearchDictionaryDrawer
        dictionary={dictionary}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropTextSearchDictionaryDialog
        dictionary={dictionary}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
