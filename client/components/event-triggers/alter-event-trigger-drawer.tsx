import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterEventTrigger,
  eventTriggerOptionsQuery,
  type EventTriggerInfo,
} from "@/data/event-triggers"
import { ApiError } from "@/lib/api"
import {
  AlterEventTriggerForm,
  type AlterEventTriggerFormValues,
} from "@/components/event-triggers/alter-event-trigger-form"
import { toAlterEventTriggerChanges } from "@/components/event-triggers/event-trigger-sql"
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

export function AlterEventTriggerDrawer({
  trigger,
  open,
  onOpenChange,
}: {
  trigger: EventTriggerInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...eventTriggerOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterEventTrigger,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["event-triggers"] })
      toast.success(`Event trigger ${trigger.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter event trigger ${trigger.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterEventTriggerFormValues) {
    mutation.mutate(toAlterEventTriggerChanges(trigger, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterEventTriggerForm
          className="flex min-h-0 flex-1 flex-col"
          trigger={trigger}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter event trigger</DrawerTitle>
              <DrawerDescription>
                Change the status, owner or name of{" "}
                <strong>{trigger.name}</strong>. The event, function and tags
                are fixed at creation time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altereventtrigger.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER EVENT TRIGGER documentation"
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
