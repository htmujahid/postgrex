import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createTextSearchConfiguration,
  textSearchConfigurationOptionsQuery,
} from "@/data/text-search-configurations"
import { ApiError } from "@/lib/api"
import {
  CreateTextSearchConfigurationForm,
  type CreateTextSearchConfigurationFormValues,
} from "@/components/text-search-configurations/create-text-search-configuration-form"
import { toCreateTextSearchConfigurationOptions } from "@/components/text-search-configurations/text-search-configuration-sql"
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

export function CreateTextSearchConfigurationDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...textSearchConfigurationOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createTextSearchConfiguration,
    onSuccess: (_, { schema, name }) => {
      queryClient.invalidateQueries({
        queryKey: ["text-search-configurations"],
      })
      setOpen(false)
      toast.success(`Text search configuration ${schema}.${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create text search configuration", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateTextSearchConfigurationFormValues) {
    mutation.mutate(toCreateTextSearchConfigurationOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create configuration
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateTextSearchConfigurationForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create text search configuration</DrawerTitle>
              <DrawerDescription>
                Copy an existing configuration (with its token mappings) or
                start from a bare parser.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createtsconfig.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE TEXT SEARCH CONFIGURATION documentation"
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
