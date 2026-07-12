import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  dropTextSearchTemplate,
  type TextSearchTemplateInfo,
} from "@/data/text-search-templates"
import { ApiError } from "@/lib/api"
import { dropTextSearchTemplateSql } from "@/lib/sql/text-search-template"
import { SqlPreview } from "@/components/query/sql-preview"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export function DropTextSearchTemplateDialog({
  template,
  open,
  onOpenChange,
}: {
  template: TextSearchTemplateInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropTextSearchTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["text-search-templates"] })
      onOpenChange(false)
      toast.success(
        `Text search template ${template.schema}.${template.name} deleted`,
      )
    },
    onError: (error) => {
      toast.error(`Could not delete text search template ${template.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete text search template?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {template.schema}.{template.name}
            </strong>
            . It fails while any dictionary is still built on it. The
            following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropTextSearchTemplateSql(template.schema, template.name)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() =>
              mutation.mutate({ schema: template.schema, name: template.name })
            }
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
