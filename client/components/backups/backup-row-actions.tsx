import { useState } from "react"
import { DownloadIcon, EllipsisVerticalIcon, Trash2Icon } from "lucide-react"

import { backupDownloadUrl, type BackupInfo } from "@/data/backups"
import { DeleteBackupDialog } from "@/components/backups/delete-backup-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function BackupRowActions({ backup }: { backup: BackupInfo }) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for ${backup.name}`}
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-40">
          <DropdownMenuGroup>
            <DropdownMenuItem
              render={<a href={backupDownloadUrl(backup.name)} download={backup.name} />}
            >
              <DownloadIcon />
              Download
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(true)}>
              <Trash2Icon />
              Delete…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <DeleteBackupDialog
        backup={backup}
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
      />
    </>
  )
}
