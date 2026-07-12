import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterTextSearchConfiguration,
  textSearchConfigurationOptionsQuery,
  type TextSearchConfigurationInfo,
} from "@/data/text-search-configurations"
import { ApiError } from "@/lib/api"
import {
  AlterTextSearchConfigurationForm,
  type AlterTextSearchConfigurationFormValues,
} from "@/components/text-search-configurations/alter-text-search-configuration-form"
import { toAlterTextSearchConfigurationChanges } from "@/components/text-search-configurations/text-search-configuration-sql"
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

export function AlterTextSearchConfigurationDrawer({
  configuration,
  open,
  onOpenChange,
}: {
  configuration: TextSearchConfigurationInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...textSearchConfigurationOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterTextSearchConfiguration,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({
        queryKey: ["text-search-configurations"],
      })
      toast.success(
        `Text search configuration ${configuration.schema}.${configuration.name} altered`,
      )
    },
    onError: (error) => {
      toast.error(
        `Could not alter text search configuration ${configuration.name}`,
        {
          description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
        },
      )
    },
  })

  function onSubmit(values: AlterTextSearchConfigurationFormValues) {
    mutation.mutate(toAlterTextSearchConfigurationChanges(configuration, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterTextSearchConfigurationForm
          className="flex min-h-0 flex-1 flex-col"
          configuration={configuration}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter text search configuration</DrawerTitle>
              <DrawerDescription>
                Change the settings of{" "}
                <strong>
                  {configuration.schema}.{configuration.name}
                </strong>
                . Token mappings are managed through the SQL editor.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altertsconfig.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER TEXT SEARCH CONFIGURATION documentation"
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
