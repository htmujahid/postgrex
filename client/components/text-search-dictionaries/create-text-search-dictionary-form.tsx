import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TextSearchDictionaryOptions } from "@/data/text-search-dictionaries"
import { createTextSearchDictionarySql } from "@/lib/sql/text-search-dictionary"
import { toCreateTextSearchDictionaryOptions } from "@/components/text-search-dictionaries/text-search-dictionary-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createTextSearchDictionaryFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  template: z.string().min(1, "Template is required."),
  options: z.string(),
})

export type CreateTextSearchDictionaryFormValues = z.infer<
  typeof createTextSearchDictionaryFormSchema
>

export function CreateTextSearchDictionaryForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: TextSearchDictionaryOptions | undefined
  onSubmit: (values: CreateTextSearchDictionaryFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateTextSearchDictionaryFormValues>({
    resolver: zodResolver(createTextSearchDictionaryFormSchema),
    defaultValues: {
      schema: "public",
      name: "",
      template: "",
      options: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createTextSearchDictionarySql(
      toCreateTextSearchDictionaryOptions(values),
    )
  } catch {
    previewSql = "-- Enter a name and pick a template"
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
          />
          <SelectField
            control={form.control}
            name="template"
            label="Template"
            placeholder="pg_catalog.simple"
            options={options?.templates}
          />
          <TextField
            control={form.control}
            name="options"
            label="Options"
            placeholder="language = english"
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
