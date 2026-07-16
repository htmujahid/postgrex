import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { AggregateInfo, AggregateOptions } from "@/data/aggregates"
import { alterAggregateSql } from "@/lib/sql/aggregate"
import { toAlterAggregateChanges } from "@/components/aggregates/aggregate-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterAggregateFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  schema: z.string(),
})

export type AlterAggregateFormValues = z.infer<typeof alterAggregateFormSchema>

export function AlterAggregateForm({
  aggregate,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  aggregate: AggregateInfo
  options: AggregateOptions | undefined
  onSubmit: (values: AlterAggregateFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterAggregateFormValues>({
    resolver: zodResolver(alterAggregateFormSchema),
    defaultValues: {
      name: aggregate.name,
      owner: aggregate.owner,
      schema: aggregate.schema,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterAggregateSql(
      toAlterAggregateChanges(aggregate, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter an aggregate name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={aggregate.owner}
            options={options?.roles}
          />
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder={aggregate.schema}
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
