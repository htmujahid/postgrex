import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createEventTrigger,
  eventTriggerOptionsQuery,
} from "@/data/event-triggers"
import { ApiError } from "@/lib/api"
import {
  CreateEventTriggerForm,
  type CreateEventTriggerFormValues,
} from "@/components/event-triggers/create-event-trigger-form"
import { toCreateEventTriggerOptions } from "@/components/event-triggers/event-trigger-sql"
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

export function CreateEventTriggerDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...eventTriggerOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createEventTrigger,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["event-triggers"] })
      setOpen(false)
      toast.success(`Event trigger ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create event trigger", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateEventTriggerFormValues) {
    mutation.mutate(toCreateEventTriggerOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create event trigger
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateEventTriggerForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create event trigger</DrawerTitle>
              <DrawerDescription>
                Fire a function on DDL events in the current database. The
                function must return event_trigger; only superusers can create
                event triggers.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createeventtrigger.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE EVENT TRIGGER documentation"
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
