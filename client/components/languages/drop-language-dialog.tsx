import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { dropLanguage, type LanguageInfo } from "@/data/languages"
import { ApiError } from "@/lib/api"
import { dropLanguageSql } from "@/lib/sql/language"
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

export function DropLanguageDialog({
  language,
  open,
  onOpenChange,
}: {
  language: LanguageInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: dropLanguage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["languages"] })
      onOpenChange(false)
      toast.success(`Language ${language.name} deleted`)
    },
    onError: (error) => {
      toast.error(`Could not delete language ${language.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete language?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes <strong>{language.name}</strong>. It
            fails while functions written in the language still exist. The
            following statement will run:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SqlPreview sql={dropLanguageSql(language.name)} className="h-14" />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(language.name)}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
