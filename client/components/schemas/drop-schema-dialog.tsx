import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropSchema, type SchemaInfo } from "@/data/schemas"
import { ApiError } from "@/lib/api"
import { dropSchemaSql } from "@/lib/sql/schema"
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

export function DropSchemaDialog({
  schema,
  open,
  onOpenChange,
}: {
  schema: SchemaInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropSchema,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schemas"] })
      onOpenChange(false)
      toast.success(`Schema ${schema.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete schema ${schema.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete schema?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{schema.name}</strong>. It fails
            while the schema still contains any objects. The following
            statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={dropSchemaSql(schema.name)} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(schema.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
