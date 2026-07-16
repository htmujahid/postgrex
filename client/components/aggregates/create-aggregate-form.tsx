import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { AggregateOptions } from "@/data/aggregates"
import { createAggregateSql } from "@/lib/sql/aggregate"
import { toCreateAggregateOptions } from "@/components/aggregates/aggregate-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createAggregateFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  input_types: z.string().min(1, "Input types are required."),
  sfunc: z.string().min(1, "Transition function is required."),
  stype: z.string().min(1, "State type is required."),
  finalfunc: z.string(),
  initcond: z.string(),
})

export type CreateAggregateFormValues = z.infer<
  typeof createAggregateFormSchema
>

export function CreateAggregateForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: AggregateOptions | undefined
  onSubmit: (values: CreateAggregateFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateAggregateFormValues>({
    resolver: zodResolver(createAggregateFormSchema),
    defaultValues: {
      name: "",
      schema: "public",
      input_types: "",
      sfunc: "",
      stype: "",
      finalfunc: "",
      initcond: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createAggregateSql(toCreateAggregateOptions(values))
  } catch {
    previewSql = "-- Enter a name, input types, SFUNC and STYPE"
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
            placeholder="public"
            options={options?.schemas}
          />
          <TextField
            control={form.control}
            name="input_types"
            label="Input types"
            placeholder="numeric or *"
          />
          <TextField
            control={form.control}
            name="sfunc"
            label="Transition function"
            placeholder="schema.function"
          />
          <TextField
            control={form.control}
            name="stype"
            label="State type"
            placeholder="numeric[]"
          />
          <TextField
            control={form.control}
            name="finalfunc"
            label="Final function"
            placeholder="none"
          />
          <TextField
            control={form.control}
            name="initcond"
            label="Initial condition"
            placeholder="none"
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
