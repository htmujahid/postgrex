import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterMaterializedView,
  materializedViewOptionsQuery,
  type MaterializedViewInfo,
} from "@/data/materialized-views"
import { ApiError } from "@/lib/api"
import {
  AlterMaterializedViewForm,
  type AlterMaterializedViewFormValues,
} from "@/components/materialized-views/alter-materialized-view-form"
import { toAlterMaterializedViewChanges } from "@/components/materialized-views/materialized-view-sql"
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

export function AlterMaterializedViewDrawer({
  view,
  open,
  onOpenChange,
}: {
  view: MaterializedViewInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...materializedViewOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterMaterializedView,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["materialized-views"] })
      toast.success(`Materialized view ${view.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter materialized view ${view.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterMaterializedViewFormValues) {
    mutation.mutate(toAlterMaterializedViewChanges(view, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterMaterializedViewForm
          className="flex min-h-0 flex-1 flex-col"
          view={view}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter materialized view</DrawerTitle>
              <DrawerDescription>
                Change the settings of{" "}
                <strong>
                  {view.schema}.{view.name}
                </strong>
                . The definition is fixed at creation time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altermaterializedview.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER MATERIALIZED VIEW documentation"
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
