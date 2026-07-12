import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createSubscription } from "@/data/subscriptions"
import { ApiError } from "@/lib/api"
import {
  CreateSubscriptionForm,
  type CreateSubscriptionFormValues,
} from "@/components/subscriptions/create-subscription-form"
import { toCreateSubscriptionOptions } from "@/components/subscriptions/subscription-sql"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export function CreateSubscriptionDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: createSubscription,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] })
      setOpen(false)
      toast.success(`Subscription ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create subscription", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateSubscriptionFormValues) {
    mutation.mutate(toCreateSubscriptionOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create subscription
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateSubscriptionForm
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create subscription</DrawerTitle>
              <DrawerDescription>
                Subscribe this database to publications on another server.
                Without "connect to publisher", Postgres requires enabled,
                create slot and copy data to be off as well.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createsubscription.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE SUBSCRIPTION documentation"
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
                Create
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
