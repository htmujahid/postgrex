import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createReplicationSlot } from "@/data/replication-slots"
import { ApiError } from "@/lib/api"
import {
  CreateReplicationSlotForm,
  type CreateReplicationSlotFormValues,
} from "@/components/replication-slots/create-replication-slot-form"
import { toCreateReplicationSlotOptions } from "@/components/replication-slots/replication-slot-sql"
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

export function CreateReplicationSlotDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: createReplicationSlot,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["replication-slots"] })
      setOpen(false)
      toast.success(`Replication slot ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create replication slot", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateReplicationSlotFormValues) {
    mutation.mutate(toCreateReplicationSlotOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create slot
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateReplicationSlotForm
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create replication slot</DrawerTitle>
              <DrawerDescription>
                Slots are created through the replication management
                functions, not DDL. A logical slot decodes changes of the
                current database with its output plugin.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-REPLICATION"
                target="_blank"
                rel="noreferrer"
                aria-label="Replication management functions documentation"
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
