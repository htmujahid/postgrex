import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type {
  TextSearchTemplateInfo,
  TextSearchTemplateOptions,
} from "@/data/text-search-templates"
import { alterTextSearchTemplateSql } from "@/lib/sql/text-search-template"
import { toAlterTextSearchTemplateChanges } from "@/components/text-search-templates/text-search-template-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterTextSearchTemplateFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
})

export type AlterTextSearchTemplateFormValues = z.infer<
  typeof alterTextSearchTemplateFormSchema
>

export function AlterTextSearchTemplateForm({
  template,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  template: TextSearchTemplateInfo
  options: TextSearchTemplateOptions | undefined
  onSubmit: (values: AlterTextSearchTemplateFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterTextSearchTemplateFormValues>({
    resolver: zodResolver(alterTextSearchTemplateFormSchema),
    defaultValues: {
      name: template.name,
      schema: template.schema,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterTextSearchTemplateSql(
      toAlterTextSearchTemplateChanges(template, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a template name"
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
            placeholder={template.schema}
            options={options?.schemas}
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
