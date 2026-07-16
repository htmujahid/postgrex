import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { deleteTableRows } from "@/data/tables"
import { ApiError } from "@/lib/api"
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

export function DeleteRowsDialog({
  schema,
  table,
  ctids,
  open,
  onOpenChange,
  onDeleted,
}: {
  schema: string
  table: string
  ctids: string[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted: () => void
}) {
  const queryClient = useQueryClient()
  const label = ctids.length === 1 ? "1 row" : `${ctids.length} rows`

  const mutation = useMutation({
    mutationFn: () => deleteTableRows(schema, table, ctids),
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: ["table-data", schema, table],
      })
      onOpenChange(false)
      onDeleted()

      const deletedCount = result.results[0]?.rowCount ?? 0
      if (deletedCount === 0) {
        toast.warning(`No rows were deleted from ${schema}.${table}`, {
          description:
            "The database rejected or ignored the delete, possibly due to a rule or trigger.",
        })
      } else {
        toast.success(`Deleted ${label} from ${schema}.${table}`)
      }
    },
    onError: (error) => {
      toast.error(`Could not delete ${label}`, {
        description:
          error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {label}?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the selected {label} from{" "}
            <strong>
              {schema}.{table}
            </strong>
            .
          </AlertDialogDescription>
        </AlertDialogHeader>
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
