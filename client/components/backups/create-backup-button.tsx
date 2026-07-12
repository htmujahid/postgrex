import { useMutation, useQueryClient } from "@tanstack/react-query"
import { DatabaseBackupIcon } from "lucide-react"
import { toast } from "sonner"

import { createBackup } from "@/data/backups"
import { ApiError } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export function CreateBackupButton() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: createBackup,
    onSuccess: (backup) => {
      queryClient.invalidateQueries({ queryKey: ["backups"] })
      toast.success(`Created ${backup.name}`)
    },
    onError: (error) => {
      toast.error("Backup failed", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={mutation.isPending}
      onClick={() => mutation.mutate()}
    >
      {mutation.isPending ? <Spinner data-icon="inline-start" /> : <DatabaseBackupIcon />}
      Create backup
    </Button>
  )
}
