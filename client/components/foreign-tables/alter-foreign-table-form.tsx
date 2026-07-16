import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { ForeignTableInfo, ForeignTableOptions } from "@/data/foreign-tables"
import { alterForeignTableSql } from "@/lib/sql/foreign-table"
import {
  formatOptionsInput,
  parseCatalogOptions,
  parseOptionsInput,
} from "@/lib/sql/utils"
import { toAlterForeignTableChanges } from "@/components/foreign-tables/foreign-table-sql"
import { SelectField } from "@/components/form/select-field"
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

const alterForeignTableFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  owner: z.string(),
  options: optionsInput,
})

export type AlterForeignTableFormValues = z.infer<
  typeof alterForeignTableFormSchema
>

export function AlterForeignTableForm({
  foreignTable,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  foreignTable: ForeignTableInfo
  options: ForeignTableOptions | undefined
  onSubmit: (values: AlterForeignTableFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterForeignTableFormValues>({
    resolver: zodResolver(alterForeignTableFormSchema),
    defaultValues: {
      name: foreignTable.name,
      schema: foreignTable.schema,
      owner: foreignTable.owner,
      options: formatOptionsInput(parseCatalogOptions(foreignTable.options)),
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterForeignTableSql(
      toAlterForeignTableChanges(foreignTable, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- One key = value per line"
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
            placeholder={foreignTable.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={foreignTable.owner}
            options={options?.roles}
          />
          <TextareaField
            control={form.control}
            name="options"
            label="Options"
            placeholder={"schema_name = public\ntable_name = orders"}
            rows={4}
            className="sm:col-span-2"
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
