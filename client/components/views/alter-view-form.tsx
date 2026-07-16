import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { ViewInfo, ViewOptions } from "@/data/views"
import { alterViewSql } from "@/lib/sql/view"
import { toAlterViewChanges } from "@/components/views/view-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterViewFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  owner: z.string(),
  security_invoker: z.boolean(),
})

export type AlterViewFormValues = z.infer<typeof alterViewFormSchema>

export function AlterViewForm({
  view,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  view: ViewInfo
  options: ViewOptions | undefined
  onSubmit: (values: AlterViewFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterViewFormValues>({
    resolver: zodResolver(alterViewFormSchema),
    defaultValues: {
      name: view.name,
      schema: view.schema,
      owner: view.owner,
      security_invoker: view.securityInvoker,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterViewSql(toAlterViewChanges(view, values))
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
          <SwitchField
            control={form.control}
            name="security_invoker"
            label="Security invoker"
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
