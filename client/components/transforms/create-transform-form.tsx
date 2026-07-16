import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TransformOptions } from "@/data/transforms"
import { createTransformSql } from "@/lib/sql/transform"
import { toCreateTransformOptions } from "@/components/transforms/transform-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createTransformFormSchema = z.object({
  type: z.string().min(1, "Type is required."),
  language: z.string().min(1, "Language is required."),
  from_sql: z.string(),
  to_sql: z.string(),
})

export type CreateTransformFormValues = z.infer<
  typeof createTransformFormSchema
>

export function CreateTransformForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: TransformOptions | undefined
  onSubmit: (values: CreateTransformFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateTransformFormValues>({
    resolver: zodResolver(createTransformFormSchema),
    defaultValues: {
      type: "",
      language: "",
      from_sql: "",
      to_sql: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createTransformSql(toCreateTransformOptions(values))
  } catch {
    previewSql = "-- Enter a type, language and at least one function"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            control={form.control}
            name="type"
            label="Type"
            placeholder="hstore"
          />
          <SelectField
            control={form.control}
            name="language"
            label="Language"
            placeholder="Select a language"
            options={options?.languages}
          />
          <TextField
            control={form.control}
            name="from_sql"
            label="From SQL function"
            placeholder="hstore_to_plpython(internal)"
          />
          <TextField
            control={form.control}
            name="to_sql"
            label="To SQL function"
            placeholder="plpython_to_hstore(internal)"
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
