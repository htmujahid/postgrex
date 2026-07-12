import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterDatabase,
  databaseCreateOptionsQuery,
  type DatabaseInfo,
} from "@/data/databases"
import { ApiError } from "@/lib/api"
import {
  AlterDatabaseForm,
  type AlterDatabaseFormValues,
} from "@/components/databases/alter-database-form"
import { toAlterDatabaseChanges } from "@/components/databases/database-sql"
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

export function AlterDatabaseDrawer({
  database,
  open,
  onOpenChange,
}: {
  database: DatabaseInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...databaseCreateOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterDatabase,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["databases"] })
      toast.success(`Database ${database.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter database ${database.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterDatabaseFormValues) {
    mutation.mutate(toAlterDatabaseChanges(database, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterDatabaseForm
          className="flex min-h-0 flex-1 flex-col"
          database={database}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter database</DrawerTitle>
              <DrawerDescription>
                Change the settings of <strong>{database.name}</strong>.
                Renaming or moving the tablespace of a database with active
                connections will fail.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterdatabase.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER DATABASE documentation"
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
