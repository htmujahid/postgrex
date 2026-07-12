import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterOperatorClass,
  operatorClassOptionsQuery,
  type OperatorClassInfo,
} from "@/data/operator-classes"
import { ApiError } from "@/lib/api"
import {
  AlterOperatorClassForm,
  type AlterOperatorClassFormValues,
} from "@/components/operator-classes/alter-operator-class-form"
import { toAlterOperatorClassChanges } from "@/components/operator-classes/operator-class-sql"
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

export function AlterOperatorClassDrawer({
  operatorClass,
  open,
  onOpenChange,
}: {
  operatorClass: OperatorClassInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...operatorClassOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterOperatorClass,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["operator-classes"] })
      toast.success(`Operator class ${operatorClass.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter operator class ${operatorClass.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterOperatorClassFormValues) {
    mutation.mutate(toAlterOperatorClassChanges(operatorClass, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterOperatorClassForm
          className="flex min-h-0 flex-1 flex-col"
          operatorClass={operatorClass}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter operator class</DrawerTitle>
              <DrawerDescription>
                Change the settings of{" "}
                <strong>
                  {operatorClass.schema}.{operatorClass.name}
                </strong>{" "}
                (method {operatorClass.method}). Members are fixed at creation
                time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alteropclass.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER OPERATOR CLASS documentation"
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
