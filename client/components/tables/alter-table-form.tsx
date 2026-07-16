import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TableInfo, TableOptions } from "@/data/tables"
import { alterTableSql } from "@/lib/sql/table"
import { toAlterTableChanges } from "@/components/tables/table-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterTableFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  owner: z.string(),
})

export type AlterTableFormValues = z.infer<typeof alterTableFormSchema>

export function AlterTableForm({
  table,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  table: TableInfo
  options: TableOptions | undefined
  onSubmit: (values: AlterTableFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterTableFormValues>({
    resolver: zodResolver(alterTableFormSchema),
    defaultValues: {
      name: table.name,
      schema: table.schema,
      owner: table.owner,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterTableSql(toAlterTableChanges(table, values))
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a table name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder={table.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={table.owner}
            options={options?.roles}
          />
        </div>
      </FieldGroup>
      <Field className="border-t p-4">
        <FieldTitle className="text-xs">SQL</FieldTitle>
        <SqlPreview sql={previewSql} className="h-32" />
      </Field>
      {footer}
    </form>
  )
}
