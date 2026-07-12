import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropTable, type TableInfo } from "@/data/tables"
import { ApiError } from "@/lib/api"
import { dropTableSql } from "@/lib/sql/table"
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

export function DropTableDialog({
  table,
  open,
  onOpenChange,
}: {
  table: TableInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => dropTable(table.schema, table.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tables"] })
      onOpenChange(false)
      toast.success(`Table ${table.schema}.${table.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete table ${table.schema}.${table.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete table?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {table.schema}.{table.name}
            </strong>{" "}
            and all of its data. It fails while other objects depend on the
            table. The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropTableSql(table.schema, table.name)}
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
