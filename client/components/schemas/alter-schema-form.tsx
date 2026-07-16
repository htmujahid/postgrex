import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { SchemaInfo, SchemaOptions } from "@/data/schemas"
import { alterSchemaSql } from "@/lib/sql/schema"
import { toAlterSchemaChanges } from "@/components/schemas/schema-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterSchemaFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
})

export type AlterSchemaFormValues = z.infer<typeof alterSchemaFormSchema>

export function AlterSchemaForm({
  schema,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  schema: SchemaInfo
  options: SchemaOptions | undefined
  onSubmit: (values: AlterSchemaFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterSchemaFormValues>({
    resolver: zodResolver(alterSchemaFormSchema),
    defaultValues: {
      name: schema.name,
      owner: schema.owner,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterSchemaSql(toAlterSchemaChanges(schema, values))
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a schema name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <SelectField
          control={form.control}
          name="owner"
          label="Owner"
          placeholder={schema.owner}
          options={options?.roles}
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
