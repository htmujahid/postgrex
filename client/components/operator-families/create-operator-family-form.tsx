import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { OperatorFamilyOptions } from "@/data/operator-families"
import { createOperatorFamilySql } from "@/lib/sql/operator-family"
import { toCreateOperatorFamilyOptions } from "@/components/operator-families/operator-family-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createOperatorFamilyFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  method: z.string().min(1, "Access method is required."),
})

export type CreateOperatorFamilyFormValues = z.infer<
  typeof createOperatorFamilyFormSchema
>

export function CreateOperatorFamilyForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: OperatorFamilyOptions | undefined
  onSubmit: (values: CreateOperatorFamilyFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateOperatorFamilyFormValues>({
    resolver: zodResolver(createOperatorFamilyFormSchema),
    defaultValues: {
      schema: "",
      name: "",
      method: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    if (!values.schema || !values.method) throw new Error("incomplete")
    previewSql = createOperatorFamilySql(
      toCreateOperatorFamilyOptions(values),
    )
  } catch {
    previewSql = "-- Enter a schema, name and access method"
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
            placeholder="Select a schema…"
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="method"
            label="Access method"
            placeholder="Select a method…"
            options={options?.methods}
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
