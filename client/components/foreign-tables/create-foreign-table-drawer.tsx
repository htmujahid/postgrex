import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createForeignTable, foreignTableOptionsQuery } from "@/data/foreign-tables"
import { ApiError } from "@/lib/api"
import {
  CreateForeignTableForm,
  type CreateForeignTableFormValues,
} from "@/components/foreign-tables/create-foreign-table-form"
import { toCreateForeignTableOptions } from "@/components/foreign-tables/foreign-table-sql"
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

export function CreateForeignTableDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...foreignTableOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createForeignTable,
    onSuccess: (_, { schema, name }) => {
      queryClient.invalidateQueries({ queryKey: ["foreign-tables"] })
      setOpen(false)
      toast.success(`Foreign table ${schema}.${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create foreign table", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateForeignTableFormValues) {
    mutation.mutate(toCreateForeignTableOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create foreign table
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateForeignTableForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create foreign table</DrawerTitle>
              <DrawerDescription>
                Map a table from a foreign server into this database. The
                options depend on the server's foreign data wrapper.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createforeigntable.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE FOREIGN TABLE documentation"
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
