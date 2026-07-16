import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type {
  TextSearchConfigurationInfo,
  TextSearchConfigurationOptions,
} from "@/data/text-search-configurations"
import { alterTextSearchConfigurationSql } from "@/lib/sql/text-search-configuration"
import { toAlterTextSearchConfigurationChanges } from "@/components/text-search-configurations/text-search-configuration-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterTextSearchConfigurationFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  owner: z.string(),
})

export type AlterTextSearchConfigurationFormValues = z.infer<
  typeof alterTextSearchConfigurationFormSchema
>

export function AlterTextSearchConfigurationForm({
  configuration,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  configuration: TextSearchConfigurationInfo
  options: TextSearchConfigurationOptions | undefined
  onSubmit: (values: AlterTextSearchConfigurationFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterTextSearchConfigurationFormValues>({
    resolver: zodResolver(alterTextSearchConfigurationFormSchema),
    defaultValues: {
      name: configuration.name,
      schema: configuration.schema,
      owner: configuration.owner,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterTextSearchConfigurationSql(
      toAlterTextSearchConfigurationChanges(configuration, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a configuration name"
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
            placeholder={configuration.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={configuration.owner}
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
