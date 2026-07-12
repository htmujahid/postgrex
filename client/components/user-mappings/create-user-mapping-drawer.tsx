import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createUserMapping,
  userMappingOptionsQuery,
} from "@/data/user-mappings"
import { ApiError } from "@/lib/api"
import {
  CreateUserMappingForm,
  type CreateUserMappingFormValues,
} from "@/components/user-mappings/create-user-mapping-form"
import { toCreateUserMappingOptions } from "@/components/user-mappings/user-mapping-sql"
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

export function CreateUserMappingDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...userMappingOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createUserMapping,
    onSuccess: (_, { user, server }) => {
      queryClient.invalidateQueries({ queryKey: ["user-mappings"] })
      setOpen(false)
      toast.success(`User mapping for ${user} on ${server} created`)
    },
    onError: (error) => {
      toast.error("Could not create user mapping", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateUserMappingFormValues) {
    mutation.mutate(toCreateUserMappingOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create user mapping
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateUserMappingForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create user mapping</DrawerTitle>
              <DrawerDescription>
                Map a local role to a user on a foreign server. The options
                (typically user and password) are defined by the server's
                foreign data wrapper.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createusermapping.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE USER MAPPING documentation"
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
