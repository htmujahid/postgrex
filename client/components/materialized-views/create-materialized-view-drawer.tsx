import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createMaterializedView,
  materializedViewOptionsQuery,
} from "@/data/materialized-views"
import { ApiError } from "@/lib/api"
import {
  CreateMaterializedViewForm,
  type CreateMaterializedViewFormValues,
} from "@/components/materialized-views/create-materialized-view-form"
import { toCreateMaterializedViewOptions } from "@/components/materialized-views/materialized-view-sql"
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

export function CreateMaterializedViewDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...materializedViewOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createMaterializedView,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["materialized-views"] })
      setOpen(false)
      toast.success(`Materialized view ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create materialized view", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateMaterializedViewFormValues) {
    mutation.mutate(toCreateMaterializedViewOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create materialized view
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateMaterializedViewForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create materialized view</DrawerTitle>
              <DrawerDescription>
                Materialize the result of a query. With data off, the view is
                created empty and must be refreshed before it can be queried.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-creatematerializedview.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE MATERIALIZED VIEW documentation"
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
