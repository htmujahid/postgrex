import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterTextSearchParser,
  textSearchParserOptionsQuery,
  type TextSearchParserInfo,
} from "@/data/text-search-parsers"
import { ApiError } from "@/lib/api"
import {
  AlterTextSearchParserForm,
  type AlterTextSearchParserFormValues,
} from "@/components/text-search-parsers/alter-text-search-parser-form"
import { toAlterTextSearchParserChanges } from "@/components/text-search-parsers/text-search-parser-sql"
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

export function AlterTextSearchParserDrawer({
  parser,
  open,
  onOpenChange,
}: {
  parser: TextSearchParserInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...textSearchParserOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterTextSearchParser,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["text-search-parsers"] })
      toast.success(
        `Text search parser ${parser.schema}.${parser.name} altered`,
      )
    },
    onError: (error) => {
      toast.error(`Could not alter text search parser ${parser.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterTextSearchParserFormValues) {
    mutation.mutate(toAlterTextSearchParserChanges(parser, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterTextSearchParserForm
          className="flex min-h-0 flex-1 flex-col"
          parser={parser}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter text search parser</DrawerTitle>
              <DrawerDescription>
                Change the settings of{" "}
                <strong>
                  {parser.schema}.{parser.name}
                </strong>
                . The support functions are fixed at creation time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altertsparser.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER TEXT SEARCH PARSER documentation"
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
