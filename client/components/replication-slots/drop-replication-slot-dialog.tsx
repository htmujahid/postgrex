import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  dropReplicationSlot,
  type ReplicationSlotInfo,
} from "@/data/replication-slots"
import { ApiError } from "@/lib/api"
import { dropReplicationSlotSql } from "@/lib/sql/replication-slot"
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

export function DropReplicationSlotDialog({
  slot,
  open,
  onOpenChange,
}: {
  slot: ReplicationSlotInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropReplicationSlot,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["replication-slots"] })
      onOpenChange(false)
      toast.success(`Replication slot ${slot.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete replication slot ${slot.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete replication slot?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{slot.name}</strong>; a logical
            slot's unconsumed changes are lost. It fails while the slot is in
            active use. The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={dropReplicationSlotSql(slot.name)} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(slot.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
