import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropAggregate, type AggregateInfo } from "@/data/aggregates"
import { ApiError } from "@/lib/api"
import { dropAggregateSql } from "@/lib/sql/aggregate"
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

export function DropAggregateDialog({
  aggregate,
  open,
  onOpenChange,
}: {
  aggregate: AggregateInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropAggregate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["aggregates"] })
      onOpenChange(false)
      toast.success(`Aggregate ${aggregate.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete aggregate ${aggregate.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete aggregate?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {aggregate.schema}.{aggregate.name}({aggregate.arguments})
            </strong>
            . The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropAggregateSql(
            aggregate.schema,
            aggregate.name,
            aggregate.arguments,
          )}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(aggregate)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
