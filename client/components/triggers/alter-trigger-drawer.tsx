import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import { alterTrigger, type TriggerInfo } from "@/data/triggers"
import { ApiError } from "@/lib/api"
import {
  AlterTriggerForm,
  type AlterTriggerFormValues,
} from "@/components/triggers/alter-trigger-form"
import { toAlterTriggerChanges } from "@/components/triggers/trigger-sql"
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

export function AlterTriggerDrawer({
  trigger,
  open,
  onOpenChange,
}: {
  trigger: TriggerInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: alterTrigger,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["triggers"] })
      toast.success(`Trigger ${trigger.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter trigger ${trigger.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterTriggerFormValues) {
    mutation.mutate(toAlterTriggerChanges(trigger, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterTriggerForm
          className="flex min-h-0 flex-1 flex-col"
          trigger={trigger}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter trigger</DrawerTitle>
              <DrawerDescription>
                Rename or change the enable state of{" "}
                <strong>{trigger.name}</strong> on{" "}
                <strong>
                  {trigger.schema}.{trigger.table}
                </strong>
                . Timing, events and function are fixed at creation time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altertrigger.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER TRIGGER documentation"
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
