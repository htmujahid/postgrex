import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropProcedure, type ProcedureInfo } from "@/data/procedures"
import { ApiError } from "@/lib/api"
import { dropProcedureSql } from "@/lib/sql/procedure"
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

export function DropProcedureDialog({
  procedure,
  open,
  onOpenChange,
}: {
  procedure: ProcedureInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropProcedure,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["procedures"] })
      onOpenChange(false)
      toast.success(`Procedure ${procedure.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete procedure ${procedure.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete procedure?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {procedure.schema}.{procedure.name}({procedure.arguments})
            </strong>
            . The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropProcedureSql(
            procedure.schema,
            procedure.name,
            procedure.arguments,
          )}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(procedure)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
