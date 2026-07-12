import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterOperatorFamily,
  operatorFamilyOptionsQuery,
  type OperatorFamilyInfo,
} from "@/data/operator-families"
import { ApiError } from "@/lib/api"
import {
  AlterOperatorFamilyForm,
  type AlterOperatorFamilyFormValues,
} from "@/components/operator-families/alter-operator-family-form"
import { toAlterOperatorFamilyChanges } from "@/components/operator-families/operator-family-sql"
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

export function AlterOperatorFamilyDrawer({
  family,
  open,
  onOpenChange,
}: {
  family: OperatorFamilyInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...operatorFamilyOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterOperatorFamily,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["operator-families"] })
      toast.success(`Operator family ${family.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter operator family ${family.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterOperatorFamilyFormValues) {
    mutation.mutate(toAlterOperatorFamilyChanges(family, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterOperatorFamilyForm
          className="flex min-h-0 flex-1 flex-col"
          family={family}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter operator family</DrawerTitle>
              <DrawerDescription>
                Change the settings of{" "}
                <strong>
                  {family.schema}.{family.name}
                </strong>{" "}
                (method {family.method}).
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alteropfamily.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER OPERATOR FAMILY documentation"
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
