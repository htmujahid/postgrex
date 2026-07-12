import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { terminateBackend } from "@/data/activity"
import { ApiError } from "@/lib/api"
import { terminateBackendSql } from "@/lib/sql/activity"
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

export function TerminateBackendDialog({
  session,
  open,
  onOpenChange,
}: {
  session: { pid: number; user?: string | null; database?: string | null }
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: terminateBackend,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity"] })
      queryClient.invalidateQueries({ queryKey: ["locks"] })
      onOpenChange(false)
      toast.success(`Terminated backend ${session.pid}`)
    },
    onError: (error) => {
      toast.error(`Could not terminate backend ${session.pid}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Terminate backend {session.pid}?</AlertDialogTitle>
          <AlertDialogDescription>
            This drops the connection for <strong>{session.user ?? "this backend"}</strong>{" "}
            on <strong>{session.database ?? "the cluster"}</strong>, rolling back
            any open transaction. The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={terminateBackendSql(session.pid)} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(session.pid)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Terminate
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
