import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropUserMapping, type UserMappingInfo } from "@/data/user-mappings"
import { ApiError } from "@/lib/api"
import { dropUserMappingSql } from "@/lib/sql/user-mapping"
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

export function DropUserMappingDialog({
  mapping,
  open,
  onOpenChange,
}: {
  mapping: UserMappingInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropUserMapping,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-mappings"] })
      onOpenChange(false)
      toast.success(`User mapping for ${mapping.user} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete user mapping for ${mapping.user}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete user mapping?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the mapping for{" "}
            <strong>{mapping.user}</strong> on{" "}
            <strong>{mapping.server}</strong>. The following statement will
            run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropUserMappingSql(mapping.user, mapping.server)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(mapping)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
