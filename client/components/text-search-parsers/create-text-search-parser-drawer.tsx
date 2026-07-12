import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createTextSearchParser,
  textSearchParserOptionsQuery,
} from "@/data/text-search-parsers"
import { ApiError } from "@/lib/api"
import {
  CreateTextSearchParserForm,
  type CreateTextSearchParserFormValues,
} from "@/components/text-search-parsers/create-text-search-parser-form"
import { toCreateTextSearchParserOptions } from "@/components/text-search-parsers/text-search-parser-sql"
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

export function CreateTextSearchParserDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...textSearchParserOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createTextSearchParser,
    onSuccess: (_, { schema, name }) => {
      queryClient.invalidateQueries({ queryKey: ["text-search-parsers"] })
      setOpen(false)
      toast.success(`Text search parser ${schema}.${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create text search parser", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateTextSearchParserFormValues) {
    mutation.mutate(toCreateTextSearchParserOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create parser
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateTextSearchParserForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create text search parser</DrawerTitle>
              <DrawerDescription>
                Register a parser from low-level support functions. Creating
                text search parsers requires superuser privileges.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createtsparser.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE TEXT SEARCH PARSER documentation"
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
