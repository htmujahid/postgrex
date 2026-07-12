import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createView, viewOptionsQuery } from "@/data/views"
import { ApiError } from "@/lib/api"
import {
  CreateViewForm,
  type CreateViewFormValues,
} from "@/components/views/create-view-form"
import { toCreateViewOptions } from "@/components/views/view-sql"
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

export function CreateViewDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...viewOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createView,
    onSuccess: (_, { schema, name }) => {
      queryClient.invalidateQueries({ queryKey: ["views"] })
      setOpen(false)
      toast.success(`View ${schema}.${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create view", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateViewFormValues) {
    mutation.mutate(toCreateViewOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create view
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateViewForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create view</DrawerTitle>
              <DrawerDescription>
                The definition is the view's SELECT statement. With "or
                replace" an existing view of the same name is redefined.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createview.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE VIEW documentation"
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
