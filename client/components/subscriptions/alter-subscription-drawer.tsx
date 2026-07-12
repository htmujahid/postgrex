import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterSubscription,
  subscriptionOptionsQuery,
  type SubscriptionInfo,
} from "@/data/subscriptions"
import { ApiError } from "@/lib/api"
import {
  AlterSubscriptionForm,
  type AlterSubscriptionFormValues,
} from "@/components/subscriptions/alter-subscription-form"
import { toAlterSubscriptionChanges } from "@/components/subscriptions/subscription-sql"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export function AlterSubscriptionDrawer({
  subscription,
  open,
  onOpenChange,
}: {
  subscription: SubscriptionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...subscriptionOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterSubscription,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] })
      toast.success(`Subscription ${subscription.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter subscription ${subscription.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterSubscriptionFormValues) {
    mutation.mutate(toAlterSubscriptionChanges(subscription, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterSubscriptionForm
          className="flex min-h-0 flex-1 flex-col"
          subscription={subscription}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter subscription</DrawerTitle>
              <DrawerDescription>
                Change the settings of <strong>{subscription.name}</strong>.
                Changing the connection or publications of an enabled
                subscription may require the publisher to be reachable.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altersubscription.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER SUBSCRIPTION documentation"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon-sm" }),
                  "absolute top-3 right-3",
                )}
              >
                <ExternalLinkIcon />
              </a>
            </DrawerHeader>
          }
          footer={
            <DrawerFooter>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending && <Spinner data-icon="inline-start" />}
                Save changes
              </Button>
              <DrawerClose render={<Button variant="outline" />}>
                Cancel
              </DrawerClose>
            </DrawerFooter>
          }
        />
      </DrawerContent>
    </Drawer>
  )
}
