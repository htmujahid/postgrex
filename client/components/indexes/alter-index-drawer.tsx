import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import { alterIndex, type IndexInfo } from "@/data/indexes"
import { ApiError } from "@/lib/api"
import {
  AlterIndexForm,
  type AlterIndexFormValues,
} from "@/components/indexes/alter-index-form"
import { toAlterIndexChanges } from "@/components/indexes/index-sql"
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

export function AlterIndexDrawer({
  index,
  open,
  onOpenChange,
}: {
  index: IndexInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: alterIndex,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["indexes"] })
      toast.success(`Index ${index.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter index ${index.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterIndexFormValues) {
    mutation.mutate(toAlterIndexChanges(index, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterIndexForm
          className="flex min-h-0 flex-1 flex-col"
          index={index}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter index</DrawerTitle>
              <DrawerDescription>
                Rename{" "}
                <strong>
                  {index.schema}.{index.name}
                </strong>
                . Other index changes require dropping and recreating it.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterindex.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER INDEX documentation"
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
