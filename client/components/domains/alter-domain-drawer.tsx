import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterDomain,
  domainOptionsQuery,
  type DomainInfo,
} from "@/data/domains"
import { ApiError } from "@/lib/api"
import {
  AlterDomainForm,
  type AlterDomainFormValues,
} from "@/components/domains/alter-domain-form"
import { toAlterDomainChanges } from "@/components/domains/domain-sql"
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

export function AlterDomainDrawer({
  domain,
  open,
  onOpenChange,
}: {
  domain: DomainInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...domainOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterDomain,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["domains"] })
      toast.success(`Domain ${domain.schema}.${domain.name} altered`)
    },
    onError: (error) => {
      toast.error(
        `Could not alter domain ${domain.schema}.${domain.name}`,
        {
          description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
        },
      )
    },
  })

  function onSubmit(values: AlterDomainFormValues) {
    mutation.mutate(toAlterDomainChanges(domain, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterDomainForm
          className="flex min-h-0 flex-1 flex-col"
          domain={domain}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter domain</DrawerTitle>
              <DrawerDescription>
                Change{" "}
                <strong>
                  {domain.schema}.{domain.name}
                </strong>
                . Check constraints can be added or dropped through the SQL
                editor.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterdomain.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER DOMAIN documentation"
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
