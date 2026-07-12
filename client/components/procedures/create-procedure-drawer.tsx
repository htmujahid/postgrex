import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createProcedure, procedureOptionsQuery } from "@/data/procedures"
import { ApiError } from "@/lib/api"
import {
  CreateProcedureForm,
  type CreateProcedureFormValues,
} from "@/components/procedures/create-procedure-form"
import { toCreateProcedureOptions } from "@/components/procedures/procedure-sql"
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

export function CreateProcedureDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...procedureOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createProcedure,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["procedures"] })
      setOpen(false)
      toast.success(`Procedure ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create procedure", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateProcedureFormValues) {
    mutation.mutate(toCreateProcedureOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create procedure
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateProcedureForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create procedure</DrawerTitle>
              <DrawerDescription>
                Add a new procedure callable with CALL. The body runs in the
                selected language; the argument list is passed through
                verbatim. SECURITY DEFINER procedures run with the owner's
                privileges.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createprocedure.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE PROCEDURE documentation"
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
