import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropCollation, type CollationInfo } from "@/data/collations"
import { ApiError } from "@/lib/api"
import { dropCollationSql } from "@/lib/sql/collation"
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

export function DropCollationDialog({
  collation,
  open,
  onOpenChange,
}: {
  collation: CollationInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => dropCollation(collation.schema, collation.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collations"] })
      onOpenChange(false)
      toast.success(`Collation ${collation.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete collation ${collation.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete collation?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {collation.schema}.{collation.name}
            </strong>
            . It fails while any column still uses it. The following statement
            will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropCollationSql(collation.schema, collation.name)}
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
