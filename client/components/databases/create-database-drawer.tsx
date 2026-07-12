import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createDatabase, databaseCreateOptionsQuery } from "@/data/databases"
import { ApiError } from "@/lib/api"
import {
  CreateDatabaseForm,
  type CreateDatabaseFormValues,
} from "@/components/databases/create-database-form"
import { toCreateDatabaseOptions } from "@/components/databases/database-sql"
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

export function CreateDatabaseDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...databaseCreateOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createDatabase,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["databases"] })
      setOpen(false)
      toast.success(`Database ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create database", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateDatabaseFormValues) {
    mutation.mutate(toCreateDatabaseOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create database
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateDatabaseForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create database</DrawerTitle>
              <DrawerDescription>
                Add a new database to the current cluster. Every field except
                the name is optional and falls back to the template's value.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createdatabase.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE DATABASE documentation"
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
