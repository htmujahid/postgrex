import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createTextSearchTemplate,
  textSearchTemplateOptionsQuery,
} from "@/data/text-search-templates"
import { ApiError } from "@/lib/api"
import {
  CreateTextSearchTemplateForm,
  type CreateTextSearchTemplateFormValues,
} from "@/components/text-search-templates/create-text-search-template-form"
import { toCreateTextSearchTemplateOptions } from "@/components/text-search-templates/text-search-template-sql"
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

export function CreateTextSearchTemplateDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...textSearchTemplateOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createTextSearchTemplate,
    onSuccess: (_, { schema, name }) => {
      queryClient.invalidateQueries({ queryKey: ["text-search-templates"] })
      setOpen(false)
      toast.success(`Text search template ${schema}.${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create text search template", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateTextSearchTemplateFormValues) {
    mutation.mutate(toCreateTextSearchTemplateOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create template
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateTextSearchTemplateForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create text search template</DrawerTitle>
              <DrawerDescription>
                Register the skeleton functions dictionaries are built on.
                Creating text search templates requires superuser privileges.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createtstemplate.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE TEXT SEARCH TEMPLATE documentation"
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
