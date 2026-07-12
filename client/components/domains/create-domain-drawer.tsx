import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createDomain, domainOptionsQuery } from "@/data/domains"
import { ApiError } from "@/lib/api"
import {
  CreateDomainForm,
  type CreateDomainFormValues,
} from "@/components/domains/create-domain-form"
import { toCreateDomainOptions } from "@/components/domains/domain-sql"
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

export function CreateDomainDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...domainOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createDomain,
    onSuccess: (_, { schema, name }) => {
      queryClient.invalidateQueries({ queryKey: ["domains"] })
      setOpen(false)
      toast.success(`Domain ${schema}.${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create domain", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateDomainFormValues) {
    mutation.mutate(toCreateDomainOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create domain
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateDomainForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create domain</DrawerTitle>
              <DrawerDescription>
                Define a constrained alias over a base type. In the check
                expression, VALUE refers to the value being tested.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createdomain.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE DOMAIN documentation"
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
