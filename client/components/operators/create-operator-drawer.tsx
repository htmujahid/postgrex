import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createOperator, operatorOptionsQuery } from "@/data/operators"
import { ApiError } from "@/lib/api"
import {
  CreateOperatorForm,
  type CreateOperatorFormValues,
} from "@/components/operators/create-operator-form"
import { toCreateOperatorOptions } from "@/components/operators/operator-sql"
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

export function CreateOperatorDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...operatorOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createOperator,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["operators"] })
      setOpen(false)
      toast.success(`Operator ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create operator", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateOperatorFormValues) {
    mutation.mutate(toCreateOperatorOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create operator
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateOperatorForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create operator</DrawerTitle>
              <DrawerDescription>
                Define a new operator symbol backed by an existing function.
                Leave one argument type empty for a unary operator.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createoperator.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE OPERATOR documentation"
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
