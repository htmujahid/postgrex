import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropSequence, type SequenceInfo } from "@/data/sequences"
import { ApiError } from "@/lib/api"
import { dropSequenceSql } from "@/lib/sql/sequence"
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

export function DropSequenceDialog({
  sequence,
  open,
  onOpenChange,
}: {
  sequence: SequenceInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => dropSequence(sequence.schema, sequence.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sequences"] })
      onOpenChange(false)
      toast.success(`Sequence ${sequence.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete sequence ${sequence.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete sequence?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {sequence.schema}.{sequence.name}
            </strong>
            . It fails while a column default still depends on it. The
            following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropSequenceSql(sequence.schema, sequence.name)}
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
