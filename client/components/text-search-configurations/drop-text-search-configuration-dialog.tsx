import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  dropTextSearchConfiguration,
  type TextSearchConfigurationInfo,
} from "@/data/text-search-configurations"
import { ApiError } from "@/lib/api"
import { dropTextSearchConfigurationSql } from "@/lib/sql/text-search-configuration"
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

export function DropTextSearchConfigurationDialog({
  configuration,
  open,
  onOpenChange,
}: {
  configuration: TextSearchConfigurationInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropTextSearchConfiguration,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["text-search-configurations"],
      })
      onOpenChange(false)
      toast.success(
        `Text search configuration ${configuration.schema}.${configuration.name} deleted`,
      )
    },
    onError: (error) => {
      toast.error(
        `Could not delete text search configuration ${configuration.name}`,
        {
          description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
        },
      )
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete text search configuration?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {configuration.schema}.{configuration.name}
            </strong>
            . It fails while any object still depends on it. The following
            statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropTextSearchConfigurationSql(
            configuration.schema,
            configuration.name,
          )}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() =>
              mutation.mutate({
                schema: configuration.schema,
                name: configuration.name,
              })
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
