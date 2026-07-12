import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropView, type ViewInfo } from "@/data/views"
import { ApiError } from "@/lib/api"
import { dropViewSql } from "@/lib/sql/view"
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

export function DropViewDialog({
  view,
  open,
  onOpenChange,
}: {
  view: ViewInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => dropView(view.schema, view.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["views"] })
      onOpenChange(false)
      toast.success(`View ${view.schema}.${view.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete view ${view.schema}.${view.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete view?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {view.schema}.{view.name}
            </strong>
            . It fails while other objects depend on the view. The following
            statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropViewSql(view.schema, view.name)}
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
