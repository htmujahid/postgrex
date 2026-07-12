import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropRole, type RoleInfo } from "@/data/roles"
import { ApiError } from "@/lib/api"
import { dropRoleSql } from "@/lib/sql/role"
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

export function DropRoleDialog({
  role,
  open,
  onOpenChange,
}: {
  role: RoleInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] })
      onOpenChange(false)
      toast.success(`Role ${role.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete role ${role.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete role?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{role.name}</strong>. It fails if
            the role still owns objects or has privileges granted on them. The
            following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={dropRoleSql(role.name)} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(role.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
