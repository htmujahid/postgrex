import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  dropForeignDataWrapper,
  type ForeignDataWrapperInfo,
} from "@/data/foreign-data-wrappers"
import { ApiError } from "@/lib/api"
import { dropForeignDataWrapperSql } from "@/lib/sql/foreign-data-wrapper"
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

export function DropForeignDataWrapperDialog({
  wrapper,
  open,
  onOpenChange,
}: {
  wrapper: ForeignDataWrapperInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropForeignDataWrapper,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["foreign-data-wrappers"] })
      onOpenChange(false)
      toast.success(`Foreign data wrapper ${wrapper.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete foreign data wrapper ${wrapper.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete foreign data wrapper?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{wrapper.name}</strong>. It fails
            while any foreign server still depends on it. The following
            statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropForeignDataWrapperSql(wrapper.name)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(wrapper.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
