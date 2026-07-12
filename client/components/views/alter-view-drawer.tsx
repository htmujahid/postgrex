import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import { alterView, viewOptionsQuery, type ViewInfo } from "@/data/views"
import { ApiError } from "@/lib/api"
import {
  AlterViewForm,
  type AlterViewFormValues,
} from "@/components/views/alter-view-form"
import { toAlterViewChanges } from "@/components/views/view-sql"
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

export function AlterViewDrawer({
  view,
  open,
  onOpenChange,
}: {
  view: ViewInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...viewOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterView,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["views"] })
      toast.success(`View ${view.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter view ${view.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterViewFormValues) {
    mutation.mutate(toAlterViewChanges(view, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterViewForm
          className="flex min-h-0 flex-1 flex-col"
          view={view}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter view</DrawerTitle>
              <DrawerDescription>
                Rename, move or change the owner of{" "}
                <strong>
                  {view.schema}.{view.name}
                </strong>
                . Redefining the query means CREATE OR REPLACE VIEW.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterview.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER VIEW documentation"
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
