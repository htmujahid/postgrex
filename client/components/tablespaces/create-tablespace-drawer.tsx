import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createTablespace, tablespaceOptionsQuery } from "@/data/tablespaces"
import { ApiError } from "@/lib/api"
import {
  CreateTablespaceForm,
  type CreateTablespaceFormValues,
} from "@/components/tablespaces/create-tablespace-form"
import { toCreateTablespaceOptions } from "@/components/tablespaces/tablespace-sql"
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

export function CreateTablespaceDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...tablespaceOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createTablespace,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["tablespaces"] })
      setOpen(false)
      toast.success(`Tablespace ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create tablespace", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateTablespaceFormValues) {
    mutation.mutate(toCreateTablespaceOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create tablespace
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateTablespaceForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create tablespace</DrawerTitle>
              <DrawerDescription>
                Register a new storage location. The directory must already
                exist on the database server host, be empty and be owned by
                the server's system user.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createtablespace.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE TABLESPACE documentation"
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
