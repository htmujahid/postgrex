import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createPublication, publicationOptionsQuery } from "@/data/publications"
import { ApiError } from "@/lib/api"
import {
  CreatePublicationForm,
  type CreatePublicationFormValues,
} from "@/components/publications/create-publication-form"
import { toCreatePublicationOptions } from "@/components/publications/publication-sql"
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

export function CreatePublicationDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...publicationOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createPublication,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["publications"] })
      setOpen(false)
      toast.success(`Publication ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create publication", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreatePublicationFormValues) {
    mutation.mutate(toCreatePublicationOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create publication
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreatePublicationForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create publication</DrawerTitle>
              <DrawerDescription>
                Publish changes of this database's tables for logical
                replication. Without tables, schemas or "all tables" the
                publication starts empty.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createpublication.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE PUBLICATION documentation"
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
