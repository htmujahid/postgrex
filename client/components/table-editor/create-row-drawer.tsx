import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { PlusIcon } from "lucide-react"
import { toast } from "sonner"

import type { ColumnInfo } from "@/data/columns"
import { insertTableRow } from "@/data/tables"
import { ApiError } from "@/lib/api"
import {
  CreateRowForm,
  type CreateRowFormValues,
} from "@/components/table-editor/create-row-form"
import { Button } from "@/components/ui/button"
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

export function CreateRowDrawer({
  schema,
  table,
  columns,
}: {
  schema: string
  table: string
  columns: ColumnInfo[]
}) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (values: CreateRowFormValues) =>
      insertTableRow(schema, table, values.values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["table-data", schema, table] })
      setOpen(false)
      toast.success(`Inserted row into ${schema}.${table}`)
    },
    onError: (error) => {
      toast.error("Could not insert row", {
        description:
          error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateRowFormValues) {
    mutation.mutate(values)
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" variant="outline" />}>
        <PlusIcon />
        Insert row
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateRowForm
          className="flex min-h-0 flex-1 flex-col"
          schema={schema}
          table={table}
          columns={columns}
          onSubmit={onSubmit}
          header={
            <DrawerHeader>
              <DrawerTitle>Insert row</DrawerTitle>
              <DrawerDescription>
                Add a new row to{" "}
                <strong>
                  {schema}.{table}
                </strong>
                . Toggle Default to omit a column and let Postgres fill it in.
              </DrawerDescription>
            </DrawerHeader>
          }
          footer={
            <DrawerFooter>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending && <Spinner data-icon="inline-start" />}
                Insert
              </Button>
              <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
            </DrawerFooter>
          }
        />
      </DrawerContent>
    </Drawer>
  )
}
