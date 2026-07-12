import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createType, typeOptionsQuery } from "@/data/types"
import { ApiError } from "@/lib/api"
import {
  CreateTypeForm,
  type CreateTypeFormValues,
} from "@/components/types/create-type-form"
import { toCreateTypeOptions } from "@/components/types/type-sql"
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

export function CreateTypeDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...typeOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createType,
    onSuccess: (_, { schema, name }) => {
      queryClient.invalidateQueries({ queryKey: ["types"] })
      setOpen(false)
      toast.success(`Type ${schema}.${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create type", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateTypeFormValues) {
    mutation.mutate(toCreateTypeOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create type
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateTypeForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create type</DrawerTitle>
              <DrawerDescription>
                Add an enum, composite or range type — the kind select swaps
                the fields below it, and the statement follows along.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createtype.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE TYPE documentation"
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
