import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterCollation,
  collationOptionsQuery,
  type CollationInfo,
} from "@/data/collations"
import { ApiError } from "@/lib/api"
import {
  AlterCollationForm,
  type AlterCollationFormValues,
} from "@/components/collations/alter-collation-form"
import { toAlterCollationChanges } from "@/components/collations/collation-sql"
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

export function AlterCollationDrawer({
  collation,
  open,
  onOpenChange,
}: {
  collation: CollationInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...collationOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterCollation,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["collations"] })
      toast.success(`Collation ${collation.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter collation ${collation.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterCollationFormValues) {
    mutation.mutate(toAlterCollationChanges(collation, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterCollationForm
          className="flex min-h-0 flex-1 flex-col"
          collation={collation}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter collation</DrawerTitle>
              <DrawerDescription>
                Change the settings of{" "}
                <strong>
                  {collation.schema}.{collation.name}
                </strong>
                . The locale and provider are fixed at creation time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altercollation.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER COLLATION documentation"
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
