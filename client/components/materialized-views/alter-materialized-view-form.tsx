import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type {
  MaterializedViewInfo,
  MaterializedViewOptions,
} from "@/data/materialized-views"
import { alterMaterializedViewSql } from "@/lib/sql/materialized-view"
import { toAlterMaterializedViewChanges } from "@/components/materialized-views/materialized-view-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterMaterializedViewFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string(),
  owner: z.string(),
})

export type AlterMaterializedViewFormValues = z.infer<
  typeof alterMaterializedViewFormSchema
>

export function AlterMaterializedViewForm({
  view,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  view: MaterializedViewInfo
  options: MaterializedViewOptions | undefined
  onSubmit: (values: AlterMaterializedViewFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterMaterializedViewFormValues>({
    resolver: zodResolver(alterMaterializedViewFormSchema),
    defaultValues: {
      name: view.name,
      schema: view.schema,
      owner: view.owner,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterMaterializedViewSql(
      toAlterMaterializedViewChanges(view, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a view name"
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
            placeholder={view.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={view.owner}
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
