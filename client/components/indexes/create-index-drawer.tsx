import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createIndex, indexOptionsQuery } from "@/data/indexes"
import { ApiError } from "@/lib/api"
import {
  CreateIndexForm,
  type CreateIndexFormValues,
} from "@/components/indexes/create-index-form"
import { toCreateIndexOptions } from "@/components/indexes/index-sql"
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

export function CreateIndexDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...indexOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createIndex,
    onSuccess: (_, { table }) => {
      queryClient.invalidateQueries({ queryKey: ["indexes"] })
      setOpen(false)
      toast.success(`Index on ${table} created`)
    },
    onError: (error) => {
      toast.error("Could not create index", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateIndexFormValues) {
    mutation.mutate(toCreateIndexOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create index
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateIndexForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create index</DrawerTitle>
              <DrawerDescription>
                Index columns or expressions of a table. Leaving the name
                empty lets Postgres pick one.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createindex.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE INDEX documentation"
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
