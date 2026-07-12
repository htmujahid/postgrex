import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropPublication, type PublicationInfo } from "@/data/publications"
import { ApiError } from "@/lib/api"
import { dropPublicationSql } from "@/lib/sql/publication"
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

export function DropPublicationDialog({
  publication,
  open,
  onOpenChange,
}: {
  publication: PublicationInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropPublication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["publications"] })
      onOpenChange(false)
      toast.success(`Publication ${publication.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete publication ${publication.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete publication?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{publication.name}</strong>.
            Subscribers still pointing at it will fail to replicate. The
            following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropPublicationSql(publication.name)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(publication.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
