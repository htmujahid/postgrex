import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  dropTextSearchParser,
  type TextSearchParserInfo,
} from "@/data/text-search-parsers"
import { ApiError } from "@/lib/api"
import { dropTextSearchParserSql } from "@/lib/sql/text-search-parser"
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

export function DropTextSearchParserDialog({
  parser,
  open,
  onOpenChange,
}: {
  parser: TextSearchParserInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropTextSearchParser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["text-search-parsers"] })
      onOpenChange(false)
      toast.success(
        `Text search parser ${parser.schema}.${parser.name} deleted`,
      )
    },
    onError: (error) => {
      toast.error(`Could not delete text search parser ${parser.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete text search parser?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {parser.schema}.{parser.name}
            </strong>
            . It fails while any configuration still uses it. The following
            statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropTextSearchParserSql(parser.schema, parser.name)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() =>
              mutation.mutate({ schema: parser.schema, name: parser.name })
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
