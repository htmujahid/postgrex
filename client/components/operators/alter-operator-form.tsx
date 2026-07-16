import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { OperatorInfo, OperatorOptions } from "@/data/operators"
import { alterOperatorSql } from "@/lib/sql/operator"
import { toAlterOperatorChanges } from "@/components/operators/operator-sql"
import { SelectField } from "@/components/form/select-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterOperatorFormSchema = z.object({
  owner: z.string(),
  schema: z.string().min(1, "Schema is required."),
})

export type AlterOperatorFormValues = z.infer<typeof alterOperatorFormSchema>

export function AlterOperatorForm({
  operator,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  operator: OperatorInfo
  options: OperatorOptions | undefined
  onSubmit: (values: AlterOperatorFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterOperatorFormValues>({
    resolver: zodResolver(alterOperatorFormSchema),
    defaultValues: {
      owner: operator.owner,
      schema: operator.schema,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterOperatorSql(
      toAlterOperatorChanges(operator, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Select a schema"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={operator.owner}
            options={options?.roles}
            className="sm:col-span-2"
          />
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder={operator.schema}
            options={options?.schemas}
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
