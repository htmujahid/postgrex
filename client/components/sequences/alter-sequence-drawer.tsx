import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterSequence,
  sequenceOptionsQuery,
  type SequenceInfo,
} from "@/data/sequences"
import { ApiError } from "@/lib/api"
import {
  AlterSequenceForm,
  type AlterSequenceFormValues,
} from "@/components/sequences/alter-sequence-form"
import { toAlterSequenceChanges } from "@/components/sequences/sequence-sql"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export function AlterSequenceDrawer({
  sequence,
  open,
  onOpenChange,
}: {
  sequence: SequenceInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...sequenceOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterSequence,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["sequences"] })
      toast.success(`Sequence ${sequence.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter sequence ${sequence.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterSequenceFormValues) {
    mutation.mutate(toAlterSequenceChanges(sequence, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterSequenceForm
          className="flex min-h-0 flex-1 flex-col"
          sequence={sequence}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter sequence</DrawerTitle>
              <DrawerDescription>
                Change the settings of{" "}
                <strong>
                  {sequence.schema}.{sequence.name}
                </strong>
                . Restart with sets the next value the sequence returns.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altersequence.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER SEQUENCE documentation"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon-sm" }),
                  "absolute top-3 right-3",
                )}
              >
                <ExternalLinkIcon />
              </a>
            </DrawerHeader>
          }
          footer={
            <DrawerFooter>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending && <Spinner data-icon="inline-start" />}
                Save changes
              </Button>
              <DrawerClose render={<Button variant="outline" />}>
                Cancel
              </DrawerClose>
            </DrawerFooter>
          }
        />
      </DrawerContent>
    </Drawer>
  )
}
