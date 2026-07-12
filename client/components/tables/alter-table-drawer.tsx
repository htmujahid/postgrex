import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import { alterTable, tableOptionsQuery, type TableInfo } from "@/data/tables"
import { ApiError } from "@/lib/api"
import {
  AlterTableForm,
  type AlterTableFormValues,
} from "@/components/tables/alter-table-form"
import { toAlterTableChanges } from "@/components/tables/table-sql"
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

export function AlterTableDrawer({
  table,
  open,
  onOpenChange,
}: {
  table: TableInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...tableOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterTable,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["tables"] })
      toast.success(`Table ${table.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter table ${table.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterTableFormValues) {
    mutation.mutate(toAlterTableChanges(table, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterTableForm
          className="flex min-h-0 flex-1 flex-col"
          table={table}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter table</DrawerTitle>
              <DrawerDescription>
                Rename, move or change the owner of{" "}
                <strong>
                  {table.schema}.{table.name}
                </strong>
                . Column changes belong in the SQL editor.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altertable.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER TABLE documentation"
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
