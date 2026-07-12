import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropTrigger, type TriggerInfo } from "@/data/triggers"
import { ApiError } from "@/lib/api"
import { dropTriggerSql } from "@/lib/sql/trigger"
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

export function DropTriggerDialog({
  trigger,
  open,
  onOpenChange,
}: {
  trigger: TriggerInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const table = `${trigger.schema}.${trigger.table}`

  const mutation = useMutation({
    mutationFn: () => dropTrigger(table, trigger.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["triggers"] })
      onOpenChange(false)
      toast.success(`Trigger ${trigger.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete trigger ${trigger.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete trigger?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{trigger.name}</strong> on{" "}
            <strong>{table}</strong>. This action cannot be undone. The
            following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropTriggerSql(table, trigger.name)}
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
