import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropRule, type RuleInfo } from "@/data/rules"
import { ApiError } from "@/lib/api"
import { dropRuleSql } from "@/lib/sql/rule"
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

export function DropRuleDialog({
  rule,
  open,
  onOpenChange,
}: {
  rule: RuleInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const table = `${rule.schema}.${rule.table}`

  const mutation = useMutation({
    mutationFn: () => dropRule(table, rule.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rules"] })
      onOpenChange(false)
      toast.success(`Rule ${rule.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete rule ${rule.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete rule?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{rule.name}</strong> on{" "}
            <strong>{table}</strong>; queries it rewrote run unmodified again.
            The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={dropRuleSql(table, rule.name)} className="h-14" />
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
