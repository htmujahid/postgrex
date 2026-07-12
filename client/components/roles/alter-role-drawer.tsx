import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import { alterRole, roleOptionsQuery, type RoleInfo } from "@/data/roles"
import { ApiError } from "@/lib/api"
import {
  AlterRoleForm,
  type AlterRoleFormValues,
} from "@/components/roles/alter-role-form"
import { toAlterRoleChanges } from "@/components/roles/role-sql"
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

export function AlterRoleDrawer({
  role,
  open,
  onOpenChange,
}: {
  role: RoleInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...roleOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterRole,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["roles"] })
      toast.success(`Role ${role.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter role ${role.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterRoleFormValues) {
    mutation.mutate(toAlterRoleChanges(role, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterRoleForm
          className="flex min-h-0 flex-1 flex-col"
          role={role}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter role</DrawerTitle>
              <DrawerDescription>
                Change the attributes and memberships of{" "}
                <strong>{role.name}</strong>. A blank password leaves the
                current one unchanged.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterrole.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER ROLE documentation"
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
