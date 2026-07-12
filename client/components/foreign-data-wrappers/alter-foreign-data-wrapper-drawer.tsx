import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterForeignDataWrapper,
  foreignDataWrapperOptionsQuery,
  type ForeignDataWrapperInfo,
} from "@/data/foreign-data-wrappers"
import { ApiError } from "@/lib/api"
import {
  AlterForeignDataWrapperForm,
  type AlterForeignDataWrapperFormValues,
} from "@/components/foreign-data-wrappers/alter-foreign-data-wrapper-form"
import { toAlterForeignDataWrapperChanges } from "@/components/foreign-data-wrappers/foreign-data-wrapper-sql"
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

export function AlterForeignDataWrapperDrawer({
  wrapper,
  open,
  onOpenChange,
}: {
  wrapper: ForeignDataWrapperInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...foreignDataWrapperOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterForeignDataWrapper,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["foreign-data-wrappers"] })
      toast.success(`Foreign data wrapper ${wrapper.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter foreign data wrapper ${wrapper.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterForeignDataWrapperFormValues) {
    mutation.mutate(toAlterForeignDataWrapperChanges(wrapper, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterForeignDataWrapperForm
          className="flex min-h-0 flex-1 flex-col"
          wrapper={wrapper}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter foreign data wrapper</DrawerTitle>
              <DrawerDescription>
                Change the settings of <strong>{wrapper.name}</strong>.
                Handler and validator can only be set at creation here.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterforeigndatawrapper.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER FOREIGN DATA WRAPPER documentation"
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
