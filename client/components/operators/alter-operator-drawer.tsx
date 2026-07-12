import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterOperator,
  operatorOptionsQuery,
  type OperatorInfo,
} from "@/data/operators"
import { ApiError } from "@/lib/api"
import {
  AlterOperatorForm,
  type AlterOperatorFormValues,
} from "@/components/operators/alter-operator-form"
import { toAlterOperatorChanges } from "@/components/operators/operator-sql"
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

export function AlterOperatorDrawer({
  operator,
  open,
  onOpenChange,
}: {
  operator: OperatorInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...operatorOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterOperator,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["operators"] })
      toast.success(`Operator ${operator.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter operator ${operator.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterOperatorFormValues) {
    mutation.mutate(toAlterOperatorChanges(operator, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterOperatorForm
          className="flex min-h-0 flex-1 flex-col"
          operator={operator}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter operator</DrawerTitle>
              <DrawerDescription>
                Change the owner or schema of{" "}
                <strong>
                  {operator.schema}.{operator.name}
                </strong>
                . Operators cannot be renamed — the symbol is part of their
                identity.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alteroperator.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER OPERATOR documentation"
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
