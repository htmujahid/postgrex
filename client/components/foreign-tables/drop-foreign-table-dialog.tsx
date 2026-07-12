import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropForeignTable, type ForeignTableInfo } from "@/data/foreign-tables"
import { ApiError } from "@/lib/api"
import { dropForeignTableSql } from "@/lib/sql/foreign-table"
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

export function DropForeignTableDialog({
  foreignTable,
  open,
  onOpenChange,
}: {
  foreignTable: ForeignTableInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => dropForeignTable(foreignTable.schema, foreignTable.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["foreign-tables"] })
      onOpenChange(false)
      toast.success(
        `Foreign table ${foreignTable.schema}.${foreignTable.name} deleted`,
      )
    },
    onError: (error) => {
      toast.error(
        `Could not delete foreign table ${foreignTable.schema}.${foreignTable.name}`,
        {
          description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
        },
      )
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete foreign table?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes the mapping{" "}
            <strong>
              {foreignTable.schema}.{foreignTable.name}
            </strong>{" "}
            from this database; the data on the foreign server is untouched.
            The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropForeignTableSql(foreignTable.schema, foreignTable.name)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
