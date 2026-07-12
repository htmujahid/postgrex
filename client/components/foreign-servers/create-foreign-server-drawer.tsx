import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createForeignServer,
  foreignServerOptionsQuery,
} from "@/data/foreign-servers"
import { ApiError } from "@/lib/api"
import {
  CreateForeignServerForm,
  type CreateForeignServerFormValues,
} from "@/components/foreign-servers/create-foreign-server-form"
import { toCreateForeignServerOptions } from "@/components/foreign-servers/foreign-server-sql"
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

export function CreateForeignServerDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...foreignServerOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createForeignServer,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["foreign-servers"] })
      setOpen(false)
      toast.success(`Foreign server ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create foreign server", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateForeignServerFormValues) {
    mutation.mutate(toCreateForeignServerOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create server
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateForeignServerForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create foreign server</DrawerTitle>
              <DrawerDescription>
                Define a connection to an external data source through one of
                the installed foreign data wrappers.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createserver.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE SERVER documentation"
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
