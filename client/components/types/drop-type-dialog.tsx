import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropType, type TypeInfo } from "@/data/types"
import { ApiError } from "@/lib/api"
import { dropTypeSql } from "@/lib/sql/type"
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

export function DropTypeDialog({
  type,
  open,
  onOpenChange,
}: {
  type: TypeInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (target: TypeInfo) => dropType(target.schema, target.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["types"] })
      onOpenChange(false)
      toast.success(`Type ${type.schema}.${type.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete type ${type.schema}.${type.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete type?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {type.schema}.{type.name}
            </strong>
            . It fails while any table column, function or other object still
            uses the type. The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropTypeSql(type.schema, type.name)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(type)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
