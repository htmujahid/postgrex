import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropPolicy, type PolicyInfo } from "@/data/policies"
import { ApiError } from "@/lib/api"
import { dropPolicySql } from "@/lib/sql/policy"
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

export function DropPolicyDialog({
  policy,
  open,
  onOpenChange,
}: {
  policy: PolicyInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const table = `${policy.schema}.${policy.table}`

  const mutation = useMutation({
    mutationFn: () => dropPolicy(table, policy.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["policies"] })
      onOpenChange(false)
      toast.success(`Policy ${policy.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete policy ${policy.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete policy?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{policy.name}</strong> on{" "}
            <strong>{table}</strong>. If row level security stays enabled with
            no remaining policies, the table denies all access by default. The
            following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={dropPolicySql(table, policy.name)} className="h-14" />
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
