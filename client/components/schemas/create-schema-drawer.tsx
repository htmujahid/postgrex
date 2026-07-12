import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createSchema, schemaOptionsQuery } from "@/data/schemas"
import { ApiError } from "@/lib/api"
import {
  CreateSchemaForm,
  type CreateSchemaFormValues,
} from "@/components/schemas/create-schema-form"
import { toCreateSchemaOptions } from "@/components/schemas/schema-sql"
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

export function CreateSchemaDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...schemaOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createSchema,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["schemas"] })
      setOpen(false)
      toast.success(`Schema ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create schema", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateSchemaFormValues) {
    mutation.mutate(toCreateSchemaOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create schema
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateSchemaForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create schema</DrawerTitle>
              <DrawerDescription>
                Add a new schema to the current database. Without an owner it
                belongs to the current user.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createschema.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE SCHEMA documentation"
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
