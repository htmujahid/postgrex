import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterExtension,
  extensionOptionsQuery,
  type ExtensionInfo,
} from "@/data/extensions"
import { ApiError } from "@/lib/api"
import {
  AlterExtensionForm,
  type AlterExtensionFormValues,
} from "@/components/extensions/alter-extension-form"
import { toAlterExtensionChanges } from "@/components/extensions/extension-sql"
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

export function AlterExtensionDrawer({
  extension,
  open,
  onOpenChange,
}: {
  extension: ExtensionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...extensionOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterExtension,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["extensions"] })
      toast.success(`Extension ${extension.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter extension ${extension.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterExtensionFormValues) {
    mutation.mutate(toAlterExtensionChanges(extension, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterExtensionForm
          className="flex min-h-0 flex-1 flex-col"
          extension={extension}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter extension</DrawerTitle>
              <DrawerDescription>
                Update <strong>{extension.name}</strong> or move it to another
                schema. Only relocatable extensions can change schema.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterextension.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER EXTENSION documentation"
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
