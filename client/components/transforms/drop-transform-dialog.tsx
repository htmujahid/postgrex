import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropTransform, type TransformInfo } from "@/data/transforms"
import { ApiError } from "@/lib/api"
import { dropTransformSql } from "@/lib/sql/transform"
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

export function DropTransformDialog({
  transform,
  open,
  onOpenChange,
}: {
  transform: TransformInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropTransform,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transforms"] })
      onOpenChange(false)
      toast.success(
        `Transform for ${transform.type} (${transform.language}) deleted`,
      )
    },
    onError: (error) => {
      toast.error(`Could not delete transform for ${transform.type}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete transform?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the transform for{" "}
            <strong>{transform.type}</strong> in{" "}
            <strong>{transform.language}</strong>. The following statement
            will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropTransformSql(transform.type, transform.language)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(transform)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
