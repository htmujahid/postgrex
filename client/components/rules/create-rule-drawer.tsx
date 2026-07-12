import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createRule, ruleOptionsQuery } from "@/data/rules"
import { ApiError } from "@/lib/api"
import {
  CreateRuleForm,
  type CreateRuleFormValues,
} from "@/components/rules/create-rule-form"
import { toCreateRuleOptions } from "@/components/rules/rule-sql"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export function CreateRuleDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...ruleOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createRule,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["rules"] })
      setOpen(false)
      toast.success(`Rule ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create rule", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateRuleFormValues) {
    mutation.mutate(toCreateRuleOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create rule
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateRuleForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create rule</DrawerTitle>
              <DrawerDescription>
                Rewrite queries against a table or view. The command runs
                instead of (or in addition to) the original query.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createrule.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE RULE documentation"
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
                Create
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
