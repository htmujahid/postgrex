import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createRole, roleOptionsQuery } from "@/data/roles"
import { ApiError } from "@/lib/api"
import {
  CreateRoleForm,
  type CreateRoleFormValues,
} from "@/components/roles/create-role-form"
import { toCreateRoleOptions } from "@/components/roles/role-sql"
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

export function CreateRoleDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...roleOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createRole,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["roles"] })
      setOpen(false)
      toast.success(`Role ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create role", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateRoleFormValues) {
    mutation.mutate(toCreateRoleOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create role
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateRoleForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create role</DrawerTitle>
              <DrawerDescription>
                Add a new role to the current cluster. Toggles left at their
                default are omitted from the statement.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createrole.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE ROLE documentation"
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
