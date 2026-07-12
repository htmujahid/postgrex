import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  dropMaterializedView,
  type MaterializedViewInfo,
} from "@/data/materialized-views"
import { ApiError } from "@/lib/api"
import { dropMaterializedViewSql } from "@/lib/sql/materialized-view"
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

export function DropMaterializedViewDialog({
  view,
  open,
  onOpenChange,
}: {
  view: MaterializedViewInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => dropMaterializedView(view.schema, view.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["materialized-views"] })
      onOpenChange(false)
      toast.success(`Materialized view ${view.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete materialized view ${view.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete materialized view?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {view.schema}.{view.name}
            </strong>{" "}
            and its materialized data. It fails while other objects depend on
            it. The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropMaterializedViewSql(view.schema, view.name)}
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
