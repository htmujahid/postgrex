import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropIndex, type IndexInfo } from "@/data/indexes"
import { ApiError } from "@/lib/api"
import { dropIndexSql } from "@/lib/sql/index"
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

export function DropIndexDialog({
  index,
  open,
  onOpenChange,
}: {
  index: IndexInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => dropIndex(index.schema, index.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["indexes"] })
      onOpenChange(false)
      toast.success(`Index ${index.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete index ${index.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete index?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {index.schema}.{index.name}
            </strong>{" "}
            from {index.table}. The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropIndexSql(index.schema, index.name)}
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
