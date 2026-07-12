import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterProcedure,
  procedureOptionsQuery,
  type ProcedureInfo,
} from "@/data/procedures"
import { ApiError } from "@/lib/api"
import {
  AlterProcedureForm,
  type AlterProcedureFormValues,
} from "@/components/procedures/alter-procedure-form"
import { toAlterProcedureChanges } from "@/components/procedures/procedure-sql"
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

export function AlterProcedureDrawer({
  procedure,
  open,
  onOpenChange,
}: {
  procedure: ProcedureInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...procedureOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterProcedure,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["procedures"] })
      toast.success(`Procedure ${procedure.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter procedure ${procedure.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterProcedureFormValues) {
    mutation.mutate(toAlterProcedureChanges(procedure, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterProcedureForm
          className="flex min-h-0 flex-1 flex-col"
          procedure={procedure}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter procedure</DrawerTitle>
              <DrawerDescription>
                Change the name, owner or schema of{" "}
                <strong>
                  {procedure.schema}.{procedure.name}({procedure.arguments})
                </strong>
                . Use create with “or replace” to change the body.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterprocedure.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER PROCEDURE documentation"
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
