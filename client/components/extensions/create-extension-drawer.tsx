import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createExtension, extensionOptionsQuery } from "@/data/extensions"
import { ApiError } from "@/lib/api"
import {
  CreateExtensionForm,
  type CreateExtensionFormValues,
} from "@/components/extensions/create-extension-form"
import { toCreateExtensionOptions } from "@/components/extensions/extension-sql"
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

export function CreateExtensionDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...extensionOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createExtension,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["extensions"] })
      setOpen(false)
      toast.success(`Extension ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create extension", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateExtensionFormValues) {
    mutation.mutate(toCreateExtensionOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create extension
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateExtensionForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create extension</DrawerTitle>
              <DrawerDescription>
                Install one of the server's available extensions into the
                current database.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createextension.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE EXTENSION documentation"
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
