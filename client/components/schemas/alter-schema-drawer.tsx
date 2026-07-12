import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterSchema,
  schemaOptionsQuery,
  type SchemaInfo,
} from "@/data/schemas"
import { ApiError } from "@/lib/api"
import {
  AlterSchemaForm,
  type AlterSchemaFormValues,
} from "@/components/schemas/alter-schema-form"
import { toAlterSchemaChanges } from "@/components/schemas/schema-sql"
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

export function AlterSchemaDrawer({
  schema,
  open,
  onOpenChange,
}: {
  schema: SchemaInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...schemaOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterSchema,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["schemas"] })
      toast.success(`Schema ${schema.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter schema ${schema.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterSchemaFormValues) {
    mutation.mutate(toAlterSchemaChanges(schema, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterSchemaForm
          className="flex min-h-0 flex-1 flex-col"
          schema={schema}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter schema</DrawerTitle>
              <DrawerDescription>
                Change the name or owner of <strong>{schema.name}</strong>.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterschema.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER SCHEMA documentation"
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
