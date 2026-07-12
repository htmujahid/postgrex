import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterLanguage,
  languageOptionsQuery,
  type LanguageInfo,
} from "@/data/languages"
import { ApiError } from "@/lib/api"
import {
  AlterLanguageForm,
  type AlterLanguageFormValues,
} from "@/components/languages/alter-language-form"
import { toAlterLanguageChanges } from "@/components/languages/language-sql"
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

export function AlterLanguageDrawer({
  language,
  open,
  onOpenChange,
}: {
  language: LanguageInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...languageOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterLanguage,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["languages"] })
      toast.success(`Language ${language.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter language ${language.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterLanguageFormValues) {
    mutation.mutate(toAlterLanguageChanges(language, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterLanguageForm
          className="flex min-h-0 flex-1 flex-col"
          language={language}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter language</DrawerTitle>
              <DrawerDescription>
                Rename <strong>{language.name}</strong> or change its owner.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterlanguage.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER LANGUAGE documentation"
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
