import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TableOptions } from "@/data/tables"
import { createTableSql } from "@/lib/sql/table"
import { toCreateTableOptions } from "@/components/tables/table-sql"
import { FieldList } from "@/components/form/field-list"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const columnSchema = z
  .object({
    name: z.string().min(1, "Required."),
    type: z.string().min(1, "Required."),
    default: z.string(),
    generated: z.string(),
    not_null: z.boolean(),
    primary_key: z.boolean(),
  })
  .refine((column) => !(column.default.trim() && column.generated.trim()), {
    path: ["generated"],
    message: "A column cannot have both a default and a generated expression.",
  })

const createTableFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  columns: z.array(columnSchema).min(1, "Add at least one column."),
})

export type CreateTableFormValues = z.infer<typeof createTableFormSchema>

const emptyColumn = {
  name: "",
  type: "",
  default: "",
  generated: "",
  not_null: false,
  primary_key: false,
}

const typeGroups: [string, string][] = [
  ["base", "Built-in types"],
  ["enum", "Enum types"],
  ["composite", "Composite types"],
  ["domain", "Domains"],
  ["range", "Range types"],
  ["custom", "Custom types"],
]

export function CreateTableForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: TableOptions | undefined
  onSubmit: (values: CreateTableFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateTableFormValues>({
    resolver: zodResolver(createTableFormSchema),
    defaultValues: {
      schema: "public",
      name: "",
      columns: [emptyColumn],
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createTableSql(toCreateTableOptions(values))
  } catch {
    previewSql = "-- Enter a table name and at least one column"
  }

  const columnTypeGroups = typeGroups.map(([group, label]) => ({
    label,
    options: (options?.types ?? []).filter((type) => type.group === group),
  }))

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
              <SelectField
                control={form.control}
                name={`columns.${index}.type`}
                label="Type"
                placeholder="text"
                groups={columnTypeGroups}
              />
              <TextField
                control={form.control}
                name={`columns.${index}.default`}
                label="Default"
                placeholder="expression"
              />
              <TextField
                control={form.control}
                name={`columns.${index}.generated`}
                label="Generated (always as, stored)"
                placeholder="expression"
              />
              <SwitchField
                control={form.control}
                name={`columns.${index}.not_null`}
                label="Not null"
              />
              <SwitchField
                control={form.control}
                name={`columns.${index}.primary_key`}
                label="Primary key"
              />
            </div>
          )}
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
