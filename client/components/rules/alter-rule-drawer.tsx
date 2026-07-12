import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import { alterRule, type RuleInfo } from "@/data/rules"
import { ApiError } from "@/lib/api"
import {
  AlterRuleForm,
  type AlterRuleFormValues,
} from "@/components/rules/alter-rule-form"
import { toAlterRuleChanges } from "@/components/rules/rule-sql"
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

export function AlterRuleDrawer({
  rule,
  open,
  onOpenChange,
}: {
  rule: RuleInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: alterRule,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["rules"] })
      toast.success(`Rule ${rule.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter rule ${rule.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterRuleFormValues) {
    mutation.mutate(toAlterRuleChanges(rule, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterRuleForm
          className="flex min-h-0 flex-1 flex-col"
          rule={rule}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter rule</DrawerTitle>
              <DrawerDescription>
                Rename <strong>{rule.name}</strong> on{" "}
                <strong>
                  {rule.schema}.{rule.table}
                </strong>
                . Renaming is the only change ALTER RULE supports.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterrule.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER RULE documentation"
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
