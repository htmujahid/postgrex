import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterForeignTable,
  foreignTableOptionsQuery,
  type ForeignTableInfo,
} from "@/data/foreign-tables"
import { ApiError } from "@/lib/api"
import {
  AlterForeignTableForm,
  type AlterForeignTableFormValues,
} from "@/components/foreign-tables/alter-foreign-table-form"
import { toAlterForeignTableChanges } from "@/components/foreign-tables/foreign-table-sql"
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

export function AlterForeignTableDrawer({
  foreignTable,
  open,
  onOpenChange,
}: {
  foreignTable: ForeignTableInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...foreignTableOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterForeignTable,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["foreign-tables"] })
      toast.success(`Foreign table ${foreignTable.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter foreign table ${foreignTable.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterForeignTableFormValues) {
    mutation.mutate(toAlterForeignTableChanges(foreignTable, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterForeignTableForm
          className="flex min-h-0 flex-1 flex-col"
          foreignTable={foreignTable}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter foreign table</DrawerTitle>
              <DrawerDescription>
                Rename, move or change the owner and options of{" "}
                <strong>
                  {foreignTable.schema}.{foreignTable.name}
                </strong>
                . The server is fixed at creation time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterforeigntable.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER FOREIGN TABLE documentation"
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
