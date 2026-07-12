import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createOperatorClass,
  operatorClassOptionsQuery,
} from "@/data/operator-classes"
import { ApiError } from "@/lib/api"
import {
  CreateOperatorClassForm,
  type CreateOperatorClassFormValues,
} from "@/components/operator-classes/create-operator-class-form"
import { toCreateOperatorClassOptions } from "@/components/operator-classes/operator-class-sql"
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

export function CreateOperatorClassDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...operatorClassOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createOperatorClass,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["operator-classes"] })
      setOpen(false)
      toast.success(`Operator class ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create operator class", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateOperatorClassFormValues) {
    mutation.mutate(toCreateOperatorClassOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create operator class
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateOperatorClassForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create operator class</DrawerTitle>
              <DrawerDescription>
                Define how a data type works with an index access method.
                Operator members use strategy numbers, function members use
                support numbers — both specific to the method.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createopclass.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE OPERATOR CLASS documentation"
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
