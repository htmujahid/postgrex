import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type {
  OperatorFamilyInfo,
  OperatorFamilyOptions,
} from "@/data/operator-families"
import { alterOperatorFamilySql } from "@/lib/sql/operator-family"
import { toAlterOperatorFamilyChanges } from "@/components/operator-families/operator-family-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterOperatorFamilyFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  schema: z.string().min(1, "Schema is required."),
})

export type AlterOperatorFamilyFormValues = z.infer<
  typeof alterOperatorFamilyFormSchema
>

export function AlterOperatorFamilyForm({
  family,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  family: OperatorFamilyInfo
  options: OperatorFamilyOptions | undefined
  onSubmit: (values: AlterOperatorFamilyFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterOperatorFamilyFormValues>({
    resolver: zodResolver(alterOperatorFamilyFormSchema),
    defaultValues: {
      name: family.name,
      owner: family.owner,
      schema: family.schema,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterOperatorFamilySql(
      toAlterOperatorFamilyChanges(family, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter an operator family name"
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
            placeholder={family.owner}
            options={options?.roles}
          />
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder={family.schema}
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
