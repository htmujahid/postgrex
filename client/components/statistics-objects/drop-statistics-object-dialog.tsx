import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  dropStatisticsObject,
  type StatisticsObjectInfo,
} from "@/data/statistics-objects"
import { ApiError } from "@/lib/api"
import { dropStatisticsSql } from "@/lib/sql/statistics-object"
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

export function DropStatisticsObjectDialog({
  statisticsObject,
  open,
  onOpenChange,
}: {
  statisticsObject: StatisticsObjectInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () =>
      dropStatisticsObject(statisticsObject.schema, statisticsObject.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["statistics-objects"] })
      onOpenChange(false)
      toast.success(`Statistics object ${statisticsObject.name} deleted`)
    },
    onError: (error) => {
      toast.error(
        `Could not delete statistics object ${statisticsObject.name}`,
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
          <AlertDialogTitle>Delete statistics object?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{statisticsObject.name}</strong>;
            the planner falls back to per-column statistics. The following
            statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropStatisticsSql(statisticsObject.schema, statisticsObject.name)}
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
