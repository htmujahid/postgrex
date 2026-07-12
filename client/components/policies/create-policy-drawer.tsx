import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createPolicy, policyOptionsQuery } from "@/data/policies"
import { ApiError } from "@/lib/api"
import {
  CreatePolicyForm,
  type CreatePolicyFormValues,
} from "@/components/policies/create-policy-form"
import { toCreatePolicyOptions } from "@/components/policies/policy-sql"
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

export function CreatePolicyDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...policyOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createPolicy,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["policies"] })
      setOpen(false)
      toast.success(`Policy ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create policy", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreatePolicyFormValues) {
    mutation.mutate(toCreatePolicyOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create policy
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreatePolicyForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create policy</DrawerTitle>
              <DrawerDescription>
                Add a row-level security policy. It only takes effect once row
                level security is enabled on the table (ALTER TABLE … ENABLE
                ROW LEVEL SECURITY).
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createpolicy.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE POLICY documentation"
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
