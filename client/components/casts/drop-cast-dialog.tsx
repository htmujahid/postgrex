import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropCast, type CastInfo } from "@/data/casts"
import { ApiError } from "@/lib/api"
import { dropCastSql } from "@/lib/sql/cast"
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

export function DropCastDialog({
  cast,
  open,
  onOpenChange,
}: {
  cast: CastInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropCast,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["casts"] })
      onOpenChange(false)
      toast.success(`Cast ${cast.source} → ${cast.target} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete cast ${cast.source} → ${cast.target}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete cast?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the cast from{" "}
            <strong>{cast.source}</strong> to <strong>{cast.target}</strong>.
            The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropCastSql(cast.source, cast.target)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(cast)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
