import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  dropOperatorClass,
  type OperatorClassInfo,
} from "@/data/operator-classes"
import { ApiError } from "@/lib/api"
import { dropOperatorClassSql } from "@/lib/sql/operator-class"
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

export function DropOperatorClassDialog({
  operatorClass,
  open,
  onOpenChange,
}: {
  operatorClass: OperatorClassInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropOperatorClass,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["operator-classes"] })
      onOpenChange(false)
      toast.success(`Operator class ${operatorClass.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete operator class ${operatorClass.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete operator class?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {operatorClass.schema}.{operatorClass.name}
            </strong>
            . It fails while any index still uses the class. The following
            statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropOperatorClassSql(
            operatorClass.schema,
            operatorClass.name,
            operatorClass.method,
          )}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(operatorClass)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
