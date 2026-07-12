import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropTablespace, type TablespaceInfo } from "@/data/tablespaces"
import { ApiError } from "@/lib/api"
import { dropTablespaceSql } from "@/lib/sql/tablespace"
import { SqlPreview } from "@/components/query/sql-preview"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export function DropTablespaceDialog({
  tablespace,
  open,
  onOpenChange,
}: {
  tablespace: TablespaceInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropTablespace,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tablespaces"] })
      onOpenChange(false)
      toast.success(`Tablespace ${tablespace.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete tablespace ${tablespace.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete tablespace?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{tablespace.name}</strong>. It
            fails while any database object still lives in it. The following
            statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={dropTablespaceSql(tablespace.name)} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(tablespace.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
