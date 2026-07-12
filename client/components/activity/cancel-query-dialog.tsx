import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { cancelQuery, type ActivityInfo } from "@/data/activity"
import { ApiError } from "@/lib/api"
import { cancelQuerySql } from "@/lib/sql/activity"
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

export function CancelQueryDialog({
  session,
  open,
  onOpenChange,
}: {
  session: ActivityInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: cancelQuery,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity"] })
      onOpenChange(false)
      toast.success(`Cancelled query for backend ${session.pid}`)
    },
    onError: (error) => {
      toast.error(`Could not cancel query for backend ${session.pid}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel query on backend {session.pid}?</AlertDialogTitle>
          <AlertDialogDescription>
            This stops the currently running statement but keeps the
            connection and any open transaction alive. The following
            statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={cancelQuerySql(session.pid)} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Back</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(session.pid)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Cancel query
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
