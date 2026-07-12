import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropAccessMethod, type AccessMethodInfo } from "@/data/access-methods"
import { ApiError } from "@/lib/api"
import { dropAccessMethodSql } from "@/lib/sql/access-method"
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

export function DropAccessMethodDialog({
  accessMethod,
  open,
  onOpenChange,
}: {
  accessMethod: AccessMethodInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropAccessMethod,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["access-methods"] })
      onOpenChange(false)
      toast.success(`Access method ${accessMethod.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete access method ${accessMethod.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete access method?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{accessMethod.name}</strong>. It
            fails while any table or index still uses it. The following
            statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropAccessMethodSql(accessMethod.name)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(accessMethod.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
