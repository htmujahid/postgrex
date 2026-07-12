import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterTextSearchTemplate,
  textSearchTemplateOptionsQuery,
  type TextSearchTemplateInfo,
} from "@/data/text-search-templates"
import { ApiError } from "@/lib/api"
import {
  AlterTextSearchTemplateForm,
  type AlterTextSearchTemplateFormValues,
} from "@/components/text-search-templates/alter-text-search-template-form"
import { toAlterTextSearchTemplateChanges } from "@/components/text-search-templates/text-search-template-sql"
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

export function AlterTextSearchTemplateDrawer({
  template,
  open,
  onOpenChange,
}: {
  template: TextSearchTemplateInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...textSearchTemplateOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterTextSearchTemplate,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["text-search-templates"] })
      toast.success(
        `Text search template ${template.schema}.${template.name} altered`,
      )
    },
    onError: (error) => {
      toast.error(`Could not alter text search template ${template.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterTextSearchTemplateFormValues) {
    mutation.mutate(toAlterTextSearchTemplateChanges(template, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterTextSearchTemplateForm
          className="flex min-h-0 flex-1 flex-col"
          template={template}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter text search template</DrawerTitle>
              <DrawerDescription>
                Change the settings of{" "}
                <strong>
                  {template.schema}.{template.name}
                </strong>
                . The support functions are fixed at creation time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altertstemplate.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER TEXT SEARCH TEMPLATE documentation"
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
