import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import { alterType, typeOptionsQuery, type TypeInfo } from "@/data/types"
import { ApiError } from "@/lib/api"
import {
  AlterTypeForm,
  type AlterTypeFormValues,
} from "@/components/types/alter-type-form"
import { toAlterTypeChanges } from "@/components/types/type-sql"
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

export function AlterTypeDrawer({
  type,
  open,
  onOpenChange,
}: {
  type: TypeInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...typeOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterType,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["types"] })
      toast.success(`Type ${type.schema}.${type.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter type ${type.schema}.${type.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterTypeFormValues) {
    mutation.mutate(toAlterTypeChanges(type, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterTypeForm
          className="flex min-h-0 flex-1 flex-col"
          type={type}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter type</DrawerTitle>
              <DrawerDescription>
                Change{" "}
                <strong>
                  {type.schema}.{type.name}
                </strong>
                {type.kind === "enum" &&
                  " — new enum values can be added, but existing ones cannot be removed or reordered"}
                .
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altertype.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER TYPE documentation"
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
