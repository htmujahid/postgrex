import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropEventTrigger, type EventTriggerInfo } from "@/data/event-triggers"
import { ApiError } from "@/lib/api"
import { dropEventTriggerSql } from "@/lib/sql/event-trigger"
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

export function DropEventTriggerDialog({
  trigger,
  open,
  onOpenChange,
}: {
  trigger: EventTriggerInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropEventTrigger,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["event-triggers"] })
      onOpenChange(false)
      toast.success(`Event trigger ${trigger.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete event trigger ${trigger.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete event trigger?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{trigger.name}</strong>. The
            function it executes is kept. The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={dropEventTriggerSql(trigger.name)} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(trigger.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
