import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TextSearchTemplateOptions } from "@/data/text-search-templates"
import { createTextSearchTemplateSql } from "@/lib/sql/text-search-template"
import { toCreateTextSearchTemplateOptions } from "@/components/text-search-templates/text-search-template-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createTextSearchTemplateFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  lexize: z.string().min(1, "Lexize function is required."),
  init: z.string(),
})

export type CreateTextSearchTemplateFormValues = z.infer<
  typeof createTextSearchTemplateFormSchema
>

export function CreateTextSearchTemplateForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: TextSearchTemplateOptions | undefined
  onSubmit: (values: CreateTextSearchTemplateFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateTextSearchTemplateFormValues>({
    resolver: zodResolver(createTextSearchTemplateFormSchema),
    defaultValues: {
      schema: "public",
      name: "",
      lexize: "",
      init: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createTextSearchTemplateSql(
      toCreateTextSearchTemplateOptions(values),
    )
  } catch {
    previewSql = "-- Enter a name and a lexize function"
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
            placeholder="public"
            options={options?.schemas}
            className="sm:col-span-2"
          />
          <TextField
            control={form.control}
            name="lexize"
            label="Lexize function"
            placeholder="schema.function"
          />
          <TextField
            control={form.control}
            name="init"
            label="Init function"
            placeholder="optional"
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
