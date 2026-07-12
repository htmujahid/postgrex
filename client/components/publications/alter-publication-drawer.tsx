import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterPublication,
  publicationOptionsQuery,
  type PublicationInfo,
} from "@/data/publications"
import { ApiError } from "@/lib/api"
import {
  AlterPublicationForm,
  type AlterPublicationFormValues,
} from "@/components/publications/alter-publication-form"
import { toAlterPublicationChanges } from "@/components/publications/publication-sql"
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

export function AlterPublicationDrawer({
  publication,
  open,
  onOpenChange,
}: {
  publication: PublicationInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...publicationOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterPublication,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["publications"] })
      toast.success(`Publication ${publication.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter publication ${publication.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterPublicationFormValues) {
    mutation.mutate(toAlterPublicationChanges(publication, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterPublicationForm
          className="flex min-h-0 flex-1 flex-col"
          publication={publication}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter publication</DrawerTitle>
              <DrawerDescription>
                Change the settings of <strong>{publication.name}</strong>.
                {publication.allTables &&
                  " A FOR ALL TABLES publication's membership cannot be changed."}
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterpublication.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER PUBLICATION documentation"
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
