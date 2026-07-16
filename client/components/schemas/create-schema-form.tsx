import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { SchemaOptions } from "@/data/schemas"
import { createSchemaSql } from "@/lib/sql/schema"
import { toCreateSchemaOptions } from "@/components/schemas/schema-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createSchemaFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
})

export type CreateSchemaFormValues = z.infer<typeof createSchemaFormSchema>

export function CreateSchemaForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: SchemaOptions | undefined
  onSubmit: (values: CreateSchemaFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateSchemaFormValues>({
    resolver: zodResolver(createSchemaFormSchema),
    defaultValues: {
      name: "",
      owner: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createSchemaSql(toCreateSchemaOptions(values))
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
          placeholder="current user"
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
