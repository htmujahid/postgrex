import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  dropOperatorFamily,
  type OperatorFamilyInfo,
} from "@/data/operator-families"
import { ApiError } from "@/lib/api"
import { dropOperatorFamilySql } from "@/lib/sql/operator-family"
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

export function DropOperatorFamilyDialog({
  family,
  open,
  onOpenChange,
}: {
  family: OperatorFamilyInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropOperatorFamily,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["operator-families"] })
      onOpenChange(false)
      toast.success(`Operator family ${family.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete operator family ${family.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete operator family?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {family.schema}.{family.name}
            </strong>
            . It fails while the family still contains operator classes. The
            following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropOperatorFamilySql(family.schema, family.name, family.method)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(family)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
