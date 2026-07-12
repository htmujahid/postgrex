import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  dropTextSearchDictionary,
  type TextSearchDictionaryInfo,
} from "@/data/text-search-dictionaries"
import { ApiError } from "@/lib/api"
import { dropTextSearchDictionarySql } from "@/lib/sql/text-search-dictionary"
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

export function DropTextSearchDictionaryDialog({
  dictionary,
  open,
  onOpenChange,
}: {
  dictionary: TextSearchDictionaryInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropTextSearchDictionary,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["text-search-dictionaries"] })
      onOpenChange(false)
      toast.success(
        `Text search dictionary ${dictionary.schema}.${dictionary.name} deleted`,
      )
    },
    onError: (error) => {
      toast.error(
        `Could not delete text search dictionary ${dictionary.name}`,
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
          <AlertDialogTitle>Delete text search dictionary?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {dictionary.schema}.{dictionary.name}
            </strong>
            . It fails while any configuration still maps tokens to it. The
            following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropTextSearchDictionarySql(dictionary.schema, dictionary.name)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() =>
              mutation.mutate({
                schema: dictionary.schema,
                name: dictionary.name,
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
