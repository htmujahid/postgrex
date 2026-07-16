import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { ForeignTableOptions } from "@/data/foreign-tables"
import { createForeignTableSql } from "@/lib/sql/foreign-table"
import { parseOptionsInput } from "@/lib/sql/utils"
import { toCreateForeignTableOptions } from "@/components/foreign-tables/foreign-table-sql"
import { FieldList } from "@/components/form/field-list"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { TextareaField } from "@/components/form/textarea-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const optionsInput = z.string().refine(
  (value) => {
    try {
      parseOptionsInput(value)
      return true
    } catch {
      return false
    }
  },
  { message: "One key = value per line." },
)

const columnSchema = z.object({
  name: z.string().min(1, "Required."),
  type: z.string().min(1, "Required."),
  not_null: z.boolean(),
})

const createForeignTableFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  server: z.string().min(1, "Server is required."),
  columns: z.array(columnSchema).min(1, "Add at least one column."),
  options: optionsInput,
})

export type CreateForeignTableFormValues = z.infer<
  typeof createForeignTableFormSchema
>

const emptyColumn = { name: "", type: "", not_null: false }

export function CreateForeignTableForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: ForeignTableOptions | undefined
  onSubmit: (values: CreateForeignTableFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateForeignTableFormValues>({
    resolver: zodResolver(createForeignTableFormSchema),
    defaultValues: {
      schema: "public",
      name: "",
      server: "",
      columns: [emptyColumn],
      options: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createForeignTableSql(toCreateForeignTableOptions(values))
  } catch {
    previewSql = "-- Enter a name, a server and at least one column"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder="public"
            options={options?.schemas}
          />
          <TextField control={form.control} name="name" label="Name" />
          <SelectField
            control={form.control}
            name="server"
            label="Server"
            placeholder="Select a foreign server…"
            options={options?.servers}
            className="sm:col-span-2"
          />
        </div>
        <FieldList
          control={form.control}
          name="columns"
          label="Columns"
          addLabel="Add column"
          emptyRow={emptyColumn}
          renderRow={(index) => (
            <div className="grid gap-2 rounded-md border p-3 sm:grid-cols-2">
              <TextField
                control={form.control}
                name={`columns.${index}.name`}
                label="Name"
              />
              <TextField
                control={form.control}
                name={`columns.${index}.type`}
                label="Type"
                placeholder="text"
              />
              <SwitchField
                control={form.control}
                name={`columns.${index}.not_null`}
                label="Not null"
              />
            </div>
          )}
        />
        <TextareaField
          control={form.control}
          name="options"
          label="Options"
          placeholder={"schema_name = public\ntable_name = orders"}
          rows={4}
        />
      </FieldGroup>
      <Field className="border-t p-4">
        <FieldTitle className="text-xs">SQL</FieldTitle>
        <SqlPreview sql={previewSql} className="h-32" />
      </Field>
      {footer}
    </form>
  )
}
