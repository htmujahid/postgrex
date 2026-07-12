import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropDatabase, type DatabaseInfo } from "@/data/databases"
import { ApiError } from "@/lib/api"
import { dropDatabaseSql } from "@/lib/sql/database"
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

export function DropDatabaseDialog({
  database,
  open,
  onOpenChange,
}: {
  database: DatabaseInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropDatabase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["databases"] })
      onOpenChange(false)
      toast.success(`Database ${database.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete database ${database.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete database?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{database.name}</strong> and all
            of its data. This action cannot be undone. The following statement
            will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={dropDatabaseSql(database.name)} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(database.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
