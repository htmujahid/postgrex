import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createFunction, functionOptionsQuery } from "@/data/functions"
import { ApiError } from "@/lib/api"
import {
  CreateFunctionForm,
  type CreateFunctionFormValues,
} from "@/components/functions/create-function-form"
import { toCreateFunctionOptions } from "@/components/functions/function-sql"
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

export function CreateFunctionDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...functionOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createFunction,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["functions"] })
      setOpen(false)
      toast.success(`Function ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create function", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateFunctionFormValues) {
    mutation.mutate(toCreateFunctionOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create function
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateFunctionForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create function</DrawerTitle>
              <DrawerDescription>
                Add a new function to the current database. The body runs in
                the selected language; the argument list is passed through
                verbatim. SECURITY DEFINER functions run with the owner's
                privileges.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createfunction.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE FUNCTION documentation"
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
