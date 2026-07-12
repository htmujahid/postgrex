import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createCast } from "@/data/casts"
import { ApiError } from "@/lib/api"
import {
  CreateCastForm,
  type CreateCastFormValues,
} from "@/components/casts/create-cast-form"
import { toCreateCastOptions } from "@/components/casts/cast-sql"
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

export function CreateCastDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: createCast,
    onSuccess: (_, { source, target }) => {
      queryClient.invalidateQueries({ queryKey: ["casts"] })
      setOpen(false)
      toast.success(`Cast ${source} → ${target} created`)
    },
    onError: (error) => {
      toast.error("Could not create cast", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateCastFormValues) {
    mutation.mutate(toCreateCastOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create cast
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateCastForm
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create cast</DrawerTitle>
              <DrawerDescription>
                Define how to convert between two data types. A function cast
                needs a conversion function; binary casts reinterpret the
                value as-is.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createcast.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE CAST documentation"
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
