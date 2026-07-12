import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropConversion, type ConversionInfo } from "@/data/conversions"
import { ApiError } from "@/lib/api"
import { dropConversionSql } from "@/lib/sql/conversion"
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

export function DropConversionDialog({
  conversion,
  open,
  onOpenChange,
}: {
  conversion: ConversionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => dropConversion(conversion.schema, conversion.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversions"] })
      onOpenChange(false)
      toast.success(`Conversion ${conversion.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete conversion ${conversion.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete conversion?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {conversion.schema}.{conversion.name}
            </strong>
            . This action cannot be undone. The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropConversionSql(conversion.schema, conversion.name)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
