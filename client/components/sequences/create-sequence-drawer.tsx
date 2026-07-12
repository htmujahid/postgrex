import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createSequence, sequenceOptionsQuery } from "@/data/sequences"
import { ApiError } from "@/lib/api"
import {
  CreateSequenceForm,
  type CreateSequenceFormValues,
} from "@/components/sequences/create-sequence-form"
import { toCreateSequenceOptions } from "@/components/sequences/sequence-sql"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export function CreateSequenceDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...sequenceOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createSequence,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["sequences"] })
      setOpen(false)
      toast.success(`Sequence ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create sequence", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateSequenceFormValues) {
    mutation.mutate(toCreateSequenceOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create sequence
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateSequenceForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create sequence</DrawerTitle>
              <DrawerDescription>
                Add a new sequence generator. Every value left empty falls
                back to the Postgres default for the chosen data type.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createsequence.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE SEQUENCE documentation"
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
                Create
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
