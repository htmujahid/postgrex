import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import { alterUserMapping, type UserMappingInfo } from "@/data/user-mappings"
import { ApiError } from "@/lib/api"
import {
  AlterUserMappingForm,
  type AlterUserMappingFormValues,
} from "@/components/user-mappings/alter-user-mapping-form"
import { toAlterUserMappingChanges } from "@/components/user-mappings/user-mapping-sql"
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

export function AlterUserMappingDrawer({
  mapping,
  open,
  onOpenChange,
}: {
  mapping: UserMappingInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: alterUserMapping,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["user-mappings"] })
      toast.success(`User mapping for ${mapping.user} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter user mapping for ${mapping.user}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterUserMappingFormValues) {
    mutation.mutate(toAlterUserMappingChanges(mapping, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterUserMappingForm
          className="flex min-h-0 flex-1 flex-col"
          mapping={mapping}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter user mapping</DrawerTitle>
              <DrawerDescription>
                Change the options of the mapping for{" "}
                <strong>{mapping.user}</strong> on{" "}
                <strong>{mapping.server}</strong>. The user and server cannot
                be changed.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterusermapping.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER USER MAPPING documentation"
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
