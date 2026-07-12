import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  dropForeignServer,
  type ForeignServerInfo,
} from "@/data/foreign-servers"
import { ApiError } from "@/lib/api"
import { dropForeignServerSql } from "@/lib/sql/foreign-server"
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

export function DropForeignServerDialog({
  server,
  open,
  onOpenChange,
}: {
  server: ForeignServerInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropForeignServer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["foreign-servers"] })
      onOpenChange(false)
      toast.success(`Foreign server ${server.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete foreign server ${server.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete foreign server?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{server.name}</strong>. It fails
            while any user mapping or foreign table still depends on it. The
            following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={dropForeignServerSql(server.name)} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(server.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
