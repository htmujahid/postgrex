import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterFunction,
  functionOptionsQuery,
  type FunctionInfo,
} from "@/data/functions"
import { ApiError } from "@/lib/api"
import {
  AlterFunctionForm,
  type AlterFunctionFormValues,
} from "@/components/functions/alter-function-form"
import { toAlterFunctionChanges } from "@/components/functions/function-sql"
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

export function AlterFunctionDrawer({
  fn,
  open,
  onOpenChange,
}: {
  fn: FunctionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...functionOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterFunction,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["functions"] })
      toast.success(`Function ${fn.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter function ${fn.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterFunctionFormValues) {
    mutation.mutate(toAlterFunctionChanges(fn, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterFunctionForm
          className="flex min-h-0 flex-1 flex-col"
          fn={fn}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter function</DrawerTitle>
              <DrawerDescription>
                Change the name, owner or schema of{" "}
                <strong>
                  {fn.schema}.{fn.name}({fn.arguments})
                </strong>
                . Use create with “or replace” to change the body.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterfunction.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER FUNCTION documentation"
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
