import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { LanguageInfo } from "@/data/languages"
import { AlterLanguageDrawer } from "@/components/languages/alter-language-drawer"
import { DropLanguageDialog } from "@/components/languages/drop-language-dialog"
import { ViewLanguageDrawer } from "@/components/languages/view-language-drawer"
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

export function LanguageRowActions({ language }: { language: LanguageInfo }) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for language ${language.name}`}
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
              View language
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter language…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={language.isSystem}
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete language…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewLanguageDrawer
        language={language}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterLanguageDrawer
        language={language}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropLanguageDialog
        language={language}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
