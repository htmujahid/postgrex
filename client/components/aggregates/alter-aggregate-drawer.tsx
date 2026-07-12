import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  aggregateOptionsQuery,
  alterAggregate,
  type AggregateInfo,
} from "@/data/aggregates"
import { ApiError } from "@/lib/api"
import {
  AlterAggregateForm,
  type AlterAggregateFormValues,
} from "@/components/aggregates/alter-aggregate-form"
import { toAlterAggregateChanges } from "@/components/aggregates/aggregate-sql"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export function AlterAggregateDrawer({
  aggregate,
  open,
  onOpenChange,
}: {
  aggregate: AggregateInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...aggregateOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterAggregate,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["aggregates"] })
      toast.success(`Aggregate ${aggregate.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter aggregate ${aggregate.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterAggregateFormValues) {
    mutation.mutate(toAlterAggregateChanges(aggregate, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterAggregateForm
          className="flex min-h-0 flex-1 flex-col"
          aggregate={aggregate}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter aggregate</DrawerTitle>
              <DrawerDescription>
                Change the name, owner or schema of{" "}
                <strong>
                  {aggregate.schema}.{aggregate.name}({aggregate.arguments})
                </strong>
                .
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alteraggregate.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER AGGREGATE documentation"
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
                Save changes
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
