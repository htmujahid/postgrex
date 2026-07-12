import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createLanguage, languageOptionsQuery } from "@/data/languages"
import { ApiError } from "@/lib/api"
import {
  CreateLanguageForm,
  type CreateLanguageFormValues,
} from "@/components/languages/create-language-form"
import { toCreateLanguageOptions } from "@/components/languages/language-sql"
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

export function CreateLanguageDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...languageOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createLanguage,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["languages"] })
      setOpen(false)
      toast.success(`Language ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create language", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateLanguageFormValues) {
    mutation.mutate(toCreateLanguageOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create language
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateLanguageForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create language</DrawerTitle>
              <DrawerDescription>
                Register a procedural language with its call handler. Most
                languages are installed via CREATE EXTENSION instead.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createlanguage.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE LANGUAGE documentation"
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
