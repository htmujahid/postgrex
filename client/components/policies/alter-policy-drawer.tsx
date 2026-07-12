import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterPolicy,
  policyOptionsQuery,
  type PolicyInfo,
} from "@/data/policies"
import { ApiError } from "@/lib/api"
import {
  AlterPolicyForm,
  type AlterPolicyFormValues,
} from "@/components/policies/alter-policy-form"
import { toAlterPolicyChanges } from "@/components/policies/policy-sql"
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

export function AlterPolicyDrawer({
  policy,
  open,
  onOpenChange,
}: {
  policy: PolicyInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...policyOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterPolicy,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["policies"] })
      toast.success(`Policy ${policy.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter policy ${policy.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterPolicyFormValues) {
    mutation.mutate(toAlterPolicyChanges(policy, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterPolicyForm
          className="flex min-h-0 flex-1 flex-col"
          policy={policy}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter policy</DrawerTitle>
              <DrawerDescription>
                Change <strong>{policy.name}</strong> on{" "}
                <strong>
                  {policy.schema}.{policy.table}
                </strong>
                . Clauses left blank stay unchanged — ALTER POLICY cannot
                remove them.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterpolicy.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER POLICY documentation"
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
