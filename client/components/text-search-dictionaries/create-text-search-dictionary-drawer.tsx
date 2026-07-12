import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createTextSearchDictionary,
  textSearchDictionaryOptionsQuery,
} from "@/data/text-search-dictionaries"
import { ApiError } from "@/lib/api"
import {
  CreateTextSearchDictionaryForm,
  type CreateTextSearchDictionaryFormValues,
} from "@/components/text-search-dictionaries/create-text-search-dictionary-form"
import { toCreateTextSearchDictionaryOptions } from "@/components/text-search-dictionaries/text-search-dictionary-sql"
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

export function CreateTextSearchDictionaryDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...textSearchDictionaryOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createTextSearchDictionary,
    onSuccess: (_, { schema, name }) => {
      queryClient.invalidateQueries({ queryKey: ["text-search-dictionaries"] })
      setOpen(false)
      toast.success(`Text search dictionary ${schema}.${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create text search dictionary", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateTextSearchDictionaryFormValues) {
    mutation.mutate(toCreateTextSearchDictionaryOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create dictionary
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateTextSearchDictionaryForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create text search dictionary</DrawerTitle>
              <DrawerDescription>
                Build a dictionary on a template. The options depend on the
                chosen template — e.g. language for snowball stemmers.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createtsdictionary.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE TEXT SEARCH DICTIONARY documentation"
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
