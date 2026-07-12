import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createTrigger, triggerOptionsQuery } from "@/data/triggers"
import { ApiError } from "@/lib/api"
import {
  CreateTriggerForm,
  type CreateTriggerFormValues,
} from "@/components/triggers/create-trigger-form"
import { toCreateTriggerOptions } from "@/components/triggers/trigger-sql"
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

export function CreateTriggerDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...triggerOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createTrigger,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["triggers"] })
      setOpen(false)
      toast.success(`Trigger ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create trigger", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateTriggerFormValues) {
    mutation.mutate(toCreateTriggerOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create trigger
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateTriggerForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create trigger</DrawerTitle>
              <DrawerDescription>
                Attach a trigger function to a table, partitioned table or
                view. INSTEAD OF triggers require a view and row level.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createtrigger.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE TRIGGER documentation"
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
