import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { OperatorOptions } from "@/data/operators"
import { createOperatorSql } from "@/lib/sql/operator"
import { toCreateOperatorOptions } from "@/components/operators/operator-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createOperatorFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  function: z.string().min(1, "Function is required."),
  left_type: z.string(),
  right_type: z.string(),
  commutator: z.string(),
  negator: z.string(),
})

export type CreateOperatorFormValues = z.infer<
  typeof createOperatorFormSchema
>

export function CreateOperatorForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: OperatorOptions | undefined
  onSubmit: (values: CreateOperatorFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateOperatorFormValues>({
    resolver: zodResolver(createOperatorFormSchema),
    defaultValues: {
      schema: "",
      name: "",
      function: "",
      left_type: "",
      right_type: "",
      commutator: "",
      negator: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createOperatorSql(toCreateOperatorOptions(values))
  } catch {
    previewSql =
      "-- Enter a schema, symbol name, function and an argument type"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField
          control={form.control}
          name="name"
          label="Name"
          placeholder="@>"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder="Select a schema…"
            options={options?.schemas}
          />
          <TextField
            control={form.control}
            name="function"
            label="Function"
            placeholder="schema.function"
          />
          <TextField
            control={form.control}
            name="left_type"
            label="Left type"
            placeholder="none (unary operator)"
          />
          <TextField
            control={form.control}
            name="right_type"
            label="Right type"
            placeholder="none (unary operator)"
          />
          <TextField
            control={form.control}
            name="commutator"
            label="Commutator"
            placeholder="optional operator"
          />
          <TextField
            control={form.control}
            name="negator"
            label="Negator"
            placeholder="optional operator"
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
