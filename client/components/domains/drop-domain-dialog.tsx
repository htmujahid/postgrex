import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropDomain, type DomainInfo } from "@/data/domains"
import { ApiError } from "@/lib/api"
import { dropDomainSql } from "@/lib/sql/domain"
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

export function DropDomainDialog({
  domain,
  open,
  onOpenChange,
}: {
  domain: DomainInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (target: DomainInfo) =>
      dropDomain(target.schema, target.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["domains"] })
      onOpenChange(false)
      toast.success(`Domain ${domain.schema}.${domain.name} deleted`)
    },
    onError: (error) => {
      toast.error(
        `Could not delete domain ${domain.schema}.${domain.name}`,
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
          <AlertDialogTitle>Delete domain?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <strong>
              {domain.schema}.{domain.name}
            </strong>
            . It fails while any column or function still uses the domain.
            The following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview
          sql={dropDomainSql(domain.schema, domain.name)}
          className="h-14"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(domain)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
