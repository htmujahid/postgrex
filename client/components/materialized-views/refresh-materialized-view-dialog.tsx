import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  refreshMaterializedView,
  type MaterializedViewInfo,
} from "@/data/materialized-views"
import { ApiError } from "@/lib/api"
import { refreshMaterializedViewSql } from "@/lib/sql/materialized-view"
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
import { Field, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"

export function RefreshMaterializedViewDialog({
  view,
  open,
  onOpenChange,
}: {
  view: MaterializedViewInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [concurrently, setConcurrently] = useState(false)
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () =>
      refreshMaterializedView(view.schema, view.name, concurrently),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["materialized-views"] })
      onOpenChange(false)
      toast.success(`Materialized view ${view.name} refreshed`)
    },
    onError: (error) => {
      toast.error(`Could not refresh materialized view ${view.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Refresh materialized view?</AlertDialogTitle>
          <AlertDialogDescription>
            Recomputes the contents of{" "}
            <strong>
              {view.schema}.{view.name}
            </strong>
            . Concurrent refresh avoids locking out readers but requires a
            unique index and a populated view. The following statement will
            run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Field orientation="horizontal" className="justify-between py-2">
          <FieldLabel htmlFor="refresh-concurrently" className="text-xs">
            Concurrently
          </FieldLabel>
          <Switch
            id="refresh-concurrently"
            checked={concurrently}
            onCheckedChange={setConcurrently}
          />
        </Field>
        <SqlPreview
          sql={refreshMaterializedViewSql(view.schema, view.name, concurrently)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Refresh
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
