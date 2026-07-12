import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createTable, tableOptionsQuery } from "@/data/tables"
import { ApiError } from "@/lib/api"
import {
  CreateTableForm,
  type CreateTableFormValues,
} from "@/components/tables/create-table-form"
import { toCreateTableOptions } from "@/components/tables/table-sql"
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

export function CreateTableDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...tableOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createTable,
    onSuccess: (_, { schema, name }) => {
      queryClient.invalidateQueries({ queryKey: ["tables"] })
      setOpen(false)
      toast.success(`Table ${schema}.${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create table", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateTableFormValues) {
    mutation.mutate(toCreateTableOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create table
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateTableForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create table</DrawerTitle>
              <DrawerDescription>
                Define the table's columns here; constraints beyond NOT NULL,
                DEFAULT and the primary key belong in the SQL editor.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createtable.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE TABLE documentation"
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
