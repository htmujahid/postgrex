import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  accessMethodOptionsQuery,
  createAccessMethod,
} from "@/data/access-methods"
import { ApiError } from "@/lib/api"
import {
  CreateAccessMethodForm,
  type CreateAccessMethodFormValues,
} from "@/components/access-methods/create-access-method-form"
import { toCreateAccessMethodOptions } from "@/components/access-methods/access-method-sql"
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

export function CreateAccessMethodDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...accessMethodOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createAccessMethod,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["access-methods"] })
      setOpen(false)
      toast.success(`Access method ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create access method", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateAccessMethodFormValues) {
    mutation.mutate(toCreateAccessMethodOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create access method
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateAccessMethodForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create access method</DrawerTitle>
              <DrawerDescription>
                Register a new table or index access method backed by a
                handler function, usually provided by an extension.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-create-access-method.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE ACCESS METHOD documentation"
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
