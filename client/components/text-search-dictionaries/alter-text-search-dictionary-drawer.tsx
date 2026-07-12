import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterTextSearchDictionary,
  textSearchDictionaryOptionsQuery,
  type TextSearchDictionaryInfo,
} from "@/data/text-search-dictionaries"
import { ApiError } from "@/lib/api"
import {
  AlterTextSearchDictionaryForm,
  type AlterTextSearchDictionaryFormValues,
} from "@/components/text-search-dictionaries/alter-text-search-dictionary-form"
import { toAlterTextSearchDictionaryChanges } from "@/components/text-search-dictionaries/text-search-dictionary-sql"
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

export function AlterTextSearchDictionaryDrawer({
  dictionary,
  open,
  onOpenChange,
}: {
  dictionary: TextSearchDictionaryInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...textSearchDictionaryOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterTextSearchDictionary,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["text-search-dictionaries"] })
      toast.success(
        `Text search dictionary ${dictionary.schema}.${dictionary.name} altered`,
      )
    },
    onError: (error) => {
      toast.error(
        `Could not alter text search dictionary ${dictionary.name}`,
        {
          description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
        },
      )
    },
  })

  function onSubmit(values: AlterTextSearchDictionaryFormValues) {
    mutation.mutate(toAlterTextSearchDictionaryChanges(dictionary, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterTextSearchDictionaryForm
          className="flex min-h-0 flex-1 flex-col"
          dictionary={dictionary}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter text search dictionary</DrawerTitle>
              <DrawerDescription>
                Change the settings of{" "}
                <strong>
                  {dictionary.schema}.{dictionary.name}
                </strong>
                . The template and its options are fixed at creation time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-altertsdictionary.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER TEXT SEARCH DICTIONARY documentation"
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
