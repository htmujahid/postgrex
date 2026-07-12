import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { collationOptionsQuery, createCollation } from "@/data/collations"
import { ApiError } from "@/lib/api"
import {
  CreateCollationForm,
  type CreateCollationFormValues,
} from "@/components/collations/create-collation-form"
import { toCreateCollationOptions } from "@/components/collations/collation-sql"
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

export function CreateCollationDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...collationOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createCollation,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["collations"] })
      setOpen(false)
      toast.success(`Collation ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create collation", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateCollationFormValues) {
    mutation.mutate(toCreateCollationOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create collation
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateCollationForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create collation</DrawerTitle>
              <DrawerDescription>
                Define a new sort order from a locale, or copy an existing
                collation.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createcollation.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE COLLATION documentation"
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
