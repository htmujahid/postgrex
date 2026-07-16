import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type {
  OperatorClassInfo,
  OperatorClassOptions,
} from "@/data/operator-classes"
import { alterOperatorClassSql } from "@/lib/sql/operator-class"
import { toAlterOperatorClassChanges } from "@/components/operator-classes/operator-class-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterOperatorClassFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  schema: z.string().min(1, "Schema is required."),
})

export type AlterOperatorClassFormValues = z.infer<
  typeof alterOperatorClassFormSchema
>

export function AlterOperatorClassForm({
  operatorClass,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  operatorClass: OperatorClassInfo
  options: OperatorClassOptions | undefined
  onSubmit: (values: AlterOperatorClassFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterOperatorClassFormValues>({
    resolver: zodResolver(alterOperatorClassFormSchema),
    defaultValues: {
      name: operatorClass.name,
      owner: operatorClass.owner,
      schema: operatorClass.schema,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterOperatorClassSql(
      toAlterOperatorClassChanges(operatorClass, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter an operator class name"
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
            placeholder={operatorClass.owner}
            options={options?.roles}
          />
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder={operatorClass.schema}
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
