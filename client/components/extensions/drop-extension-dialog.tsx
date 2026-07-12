import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropExtension, type ExtensionInfo } from "@/data/extensions"
import { ApiError } from "@/lib/api"
import { dropExtensionSql } from "@/lib/sql/extension"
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

export function DropExtensionDialog({
  extension,
  open,
  onOpenChange,
}: {
  extension: ExtensionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropExtension,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["extensions"] })
      onOpenChange(false)
      toast.success(`Extension ${extension.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete extension ${extension.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete extension?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{extension.name}</strong> from
            the current database. It fails while other objects depend on it.
            The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={dropExtensionSql(extension.name)} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(extension.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
