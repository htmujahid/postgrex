import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createForeignDataWrapper,
  foreignDataWrapperOptionsQuery,
} from "@/data/foreign-data-wrappers"
import { ApiError } from "@/lib/api"
import {
  CreateForeignDataWrapperForm,
  type CreateForeignDataWrapperFormValues,
} from "@/components/foreign-data-wrappers/create-foreign-data-wrapper-form"
import { toCreateForeignDataWrapperOptions } from "@/components/foreign-data-wrappers/foreign-data-wrapper-sql"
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

export function CreateForeignDataWrapperDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...foreignDataWrapperOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createForeignDataWrapper,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["foreign-data-wrappers"] })
      setOpen(false)
      toast.success(`Foreign data wrapper ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create foreign data wrapper", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateForeignDataWrapperFormValues) {
    mutation.mutate(toCreateForeignDataWrapperOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create wrapper
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateForeignDataWrapperForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create foreign data wrapper</DrawerTitle>
              <DrawerDescription>
                Register a new foreign data wrapper. Wrappers are usually
                installed by an extension (e.g. postgres_fdw) rather than
                created by hand.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createforeigndatawrapper.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE FOREIGN DATA WRAPPER documentation"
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
