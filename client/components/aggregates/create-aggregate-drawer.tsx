import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { aggregateOptionsQuery, createAggregate } from "@/data/aggregates"
import { ApiError } from "@/lib/api"
import {
  CreateAggregateForm,
  type CreateAggregateFormValues,
} from "@/components/aggregates/create-aggregate-form"
import { toCreateAggregateOptions } from "@/components/aggregates/aggregate-sql"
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

export function CreateAggregateDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...aggregateOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createAggregate,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["aggregates"] })
      setOpen(false)
      toast.success(`Aggregate ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create aggregate", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateAggregateFormValues) {
    mutation.mutate(toCreateAggregateOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create aggregate
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateAggregateForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create aggregate</DrawerTitle>
              <DrawerDescription>
                Add a new aggregate built from a state transition function.
                Types and function names are passed through verbatim.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createaggregate.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE AGGREGATE documentation"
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
