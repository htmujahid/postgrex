import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropSubscription, type SubscriptionInfo } from "@/data/subscriptions"
import { ApiError } from "@/lib/api"
import { dropSubscriptionSql } from "@/lib/sql/subscription"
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

export function DropSubscriptionDialog({
  subscription,
  open,
  onOpenChange,
}: {
  subscription: SubscriptionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropSubscription,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] })
      onOpenChange(false)
      toast.success(`Subscription ${subscription.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete subscription ${subscription.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete subscription?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{subscription.name}</strong>.
            Dropping a subscription with an associated replication slot
            requires the publisher to be reachable. The following statement
            will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropSubscriptionSql(subscription.name)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(subscription.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
