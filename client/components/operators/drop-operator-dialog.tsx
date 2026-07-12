import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropOperator, type OperatorInfo } from "@/data/operators"
import { ApiError } from "@/lib/api"
import { dropOperatorSql } from "@/lib/sql/operator"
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

export function DropOperatorDialog({
  operator,
  open,
  onOpenChange,
}: {
  operator: OperatorInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropOperator,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["operators"] })
      onOpenChange(false)
      toast.success(`Operator ${operator.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete operator ${operator.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete operator?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {operator.schema}.{operator.name}
            </strong>
            . It fails if other objects still depend on it. The following
            statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropOperatorSql(
            operator.schema,
            operator.name,
            operator.leftType,
            operator.rightType,
          )}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(operator)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
