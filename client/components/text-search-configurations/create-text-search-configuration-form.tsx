import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TextSearchConfigurationOptions } from "@/data/text-search-configurations"
import { createTextSearchConfigurationSql } from "@/lib/sql/text-search-configuration"
import { toCreateTextSearchConfigurationOptions } from "@/components/text-search-configurations/text-search-configuration-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createTextSearchConfigurationFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  copy_from: z.string(),
  parser: z.string(),
})

export type CreateTextSearchConfigurationFormValues = z.infer<
  typeof createTextSearchConfigurationFormSchema
>

export function CreateTextSearchConfigurationForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: TextSearchConfigurationOptions | undefined
  onSubmit: (values: CreateTextSearchConfigurationFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateTextSearchConfigurationFormValues>({
    resolver: zodResolver(createTextSearchConfigurationFormSchema),
    defaultValues: {
      schema: "public",
      name: "",
      copy_from: "",
      parser: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createTextSearchConfigurationSql(
      toCreateTextSearchConfigurationOptions(values),
    )
  } catch {
    previewSql = "-- Enter a name and pick a configuration to copy or a parser"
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
          <SelectField
            control={form.control}
            name="copy_from"
            label="Copy configuration"
            placeholder="use a parser instead"
            options={options?.configurations}
          />
          <SelectField
            control={form.control}
            name="parser"
            label="Parser"
            placeholder="ignored when copying"
            options={options?.parsers}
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
