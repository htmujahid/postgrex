import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterTablespace,
  tablespaceOptionsQuery,
  type TablespaceInfo,
} from "@/data/tablespaces"
import { ApiError } from "@/lib/api"
import {
  AlterTablespaceForm,
  type AlterTablespaceFormValues,
} from "@/components/tablespaces/alter-tablespace-form"
import { toAlterTablespaceChanges } from "@/components/tablespaces/tablespace-sql"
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

export function AlterTablespaceDrawer({
  tablespace,
  open,
  onOpenChange,
}: {
  tablespace: TablespaceInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...tablespaceOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterTablespace,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["tablespaces"] })
      toast.success(`Tablespace ${tablespace.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter tablespace ${tablespace.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterTablespaceFormValues) {
    mutation.mutate(toAlterTablespaceChanges(tablespace, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterTablespaceForm
          className="flex min-h-0 flex-1 flex-col"
          tablespace={tablespace}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter tablespace</DrawerTitle>
              <DrawerDescription>
                Change the settings of <strong>{tablespace.name}</strong>. The
                location cannot be changed after creation.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altertablespace.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER TABLESPACE documentation"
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
