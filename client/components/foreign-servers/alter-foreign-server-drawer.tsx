import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterForeignServer,
  foreignServerOptionsQuery,
  type ForeignServerInfo,
} from "@/data/foreign-servers"
import { ApiError } from "@/lib/api"
import {
  AlterForeignServerForm,
  type AlterForeignServerFormValues,
} from "@/components/foreign-servers/alter-foreign-server-form"
import { toAlterForeignServerChanges } from "@/components/foreign-servers/foreign-server-sql"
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

export function AlterForeignServerDrawer({
  server,
  open,
  onOpenChange,
}: {
  server: ForeignServerInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...foreignServerOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterForeignServer,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["foreign-servers"] })
      toast.success(`Foreign server ${server.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter foreign server ${server.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterForeignServerFormValues) {
    mutation.mutate(toAlterForeignServerChanges(server, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterForeignServerForm
          className="flex min-h-0 flex-1 flex-col"
          server={server}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter foreign server</DrawerTitle>
              <DrawerDescription>
                Change the settings of <strong>{server.name}</strong>. The
                foreign data wrapper is fixed at creation time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterserver.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER SERVER documentation"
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
