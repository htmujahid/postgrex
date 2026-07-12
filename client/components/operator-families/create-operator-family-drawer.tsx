import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createOperatorFamily,
  operatorFamilyOptionsQuery,
} from "@/data/operator-families"
import { ApiError } from "@/lib/api"
import {
  CreateOperatorFamilyForm,
  type CreateOperatorFamilyFormValues,
} from "@/components/operator-families/create-operator-family-form"
import { toCreateOperatorFamilyOptions } from "@/components/operator-families/operator-family-sql"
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

export function CreateOperatorFamilyDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...operatorFamilyOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createOperatorFamily,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["operator-families"] })
      setOpen(false)
      toast.success(`Operator family ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create operator family", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateOperatorFamilyFormValues) {
    mutation.mutate(toCreateOperatorFamilyOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create operator family
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateOperatorFamilyForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create operator family</DrawerTitle>
              <DrawerDescription>
                Create an empty family for an index access method. Members are
                added through operator classes or ALTER OPERATOR FAMILY in the
                SQL editor.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createopfamily.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE OPERATOR FAMILY documentation"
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
