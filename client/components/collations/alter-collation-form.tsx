import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { CollationInfo, CollationOptions } from "@/data/collations"
import { alterCollationSql } from "@/lib/sql/collation"
import { toAlterCollationChanges } from "@/components/collations/collation-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterCollationFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  owner: z.string(),
  refresh_version: z.boolean(),
})

export type AlterCollationFormValues = z.infer<typeof alterCollationFormSchema>

export function AlterCollationForm({
  collation,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  collation: CollationInfo
  options: CollationOptions | undefined
  onSubmit: (values: AlterCollationFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterCollationFormValues>({
    resolver: zodResolver(alterCollationFormSchema),
    defaultValues: {
      name: collation.name,
      schema: collation.schema,
      owner: collation.owner,
      refresh_version: false,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterCollationSql(
      toAlterCollationChanges(collation, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a collation name"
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
            placeholder={collation.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={collation.owner}
            options={options?.roles}
          />
          <SwitchField
            control={form.control}
            name="refresh_version"
            label="Refresh version"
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
