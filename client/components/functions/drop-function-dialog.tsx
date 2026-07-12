import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropFunction, type FunctionInfo } from "@/data/functions"
import { ApiError } from "@/lib/api"
import { dropFunctionSql } from "@/lib/sql/function"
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

export function DropFunctionDialog({
  fn,
  open,
  onOpenChange,
}: {
  fn: FunctionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropFunction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["functions"] })
      onOpenChange(false)
      toast.success(`Function ${fn.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete function ${fn.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete function?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {fn.schema}.{fn.name}({fn.arguments})
            </strong>
            . It fails if other objects (triggers, views, casts, …) depend on
            it. The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropFunctionSql(fn.schema, fn.name, fn.arguments)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(fn)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
