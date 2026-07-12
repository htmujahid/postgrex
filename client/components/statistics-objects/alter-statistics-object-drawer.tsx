import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterStatisticsObject,
  statisticsObjectOptionsQuery,
  type StatisticsObjectInfo,
} from "@/data/statistics-objects"
import { ApiError } from "@/lib/api"
import {
  AlterStatisticsObjectForm,
  type AlterStatisticsObjectFormValues,
} from "@/components/statistics-objects/alter-statistics-object-form"
import { toAlterStatisticsObjectChanges } from "@/components/statistics-objects/statistics-object-sql"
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

export function AlterStatisticsObjectDrawer({
  statisticsObject,
  open,
  onOpenChange,
}: {
  statisticsObject: StatisticsObjectInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...statisticsObjectOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterStatisticsObject,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["statistics-objects"] })
      toast.success(`Statistics object ${statisticsObject.name} altered`)
    },
    onError: (error) => {
      toast.error(
        `Could not alter statistics object ${statisticsObject.name}`,
        {
          description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
        },
      )
    },
  })

  function onSubmit(values: AlterStatisticsObjectFormValues) {
    mutation.mutate(toAlterStatisticsObjectChanges(statisticsObject, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterStatisticsObjectForm
          className="flex min-h-0 flex-1 flex-col"
          statisticsObject={statisticsObject}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter statistics object</DrawerTitle>
              <DrawerDescription>
                Change <strong>{statisticsObject.name}</strong>. The table,
                columns and kinds are fixed at creation time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterstatistics.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER STATISTICS documentation"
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
