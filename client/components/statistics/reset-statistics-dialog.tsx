import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { resetStatistics } from "@/data/statistics"
import { ApiError } from "@/lib/api"
import { resetStatisticsSql } from "@/lib/sql/statistics"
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

export function ResetStatisticsDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: resetStatistics,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["statistics"] })
      onOpenChange(false)
      toast.success("Statistics reset")
    },
    onError: (error) => {
      toast.error("Could not reset statistics", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Reset statistics?</AlertDialogTitle>
          <AlertDialogDescription>
            This zeroes every cumulative counter in the current database
            (commits, rollbacks, cache hits, per-table scan and vacuum
            activity) — the numbers on this page start over from now. It does
            not affect any table data. The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={resetStatisticsSql()} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Reset
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
