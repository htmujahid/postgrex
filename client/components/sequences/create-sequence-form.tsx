import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { SequenceOptions } from "@/data/sequences"
import { createSequenceSql } from "@/lib/sql/sequence"
import { toCreateSequenceOptions } from "@/components/sequences/sequence-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const integer = z
  .string()
  .refine((value) => value === "" || /^-?\d+$/.test(value.trim()), {
    message: "Must be an integer.",
  })

const createSequenceFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string(),
  as: z.string(),
  start: integer,
  increment: integer,
  min_value: integer,
  max_value: integer,
  cache: integer,
  cycle: z.boolean(),
})

export type CreateSequenceFormValues = z.infer<typeof createSequenceFormSchema>

const sequenceTypes = [
  { name: "smallint" },
  { name: "integer" },
  { name: "bigint" },
]

export function CreateSequenceForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: SequenceOptions | undefined
  onSubmit: (values: CreateSequenceFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateSequenceFormValues>({
    resolver: zodResolver(createSequenceFormSchema),
    defaultValues: {
      name: "",
      schema: "",
      as: "",
      start: "",
      increment: "",
      min_value: "",
      max_value: "",
      cache: "",
      cycle: false,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createSequenceSql(toCreateSequenceOptions(values))
  } catch {
    previewSql = "-- Enter a sequence name"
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
            placeholder="default schema"
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="as"
            label="Data type"
            placeholder="bigint"
            options={sequenceTypes}
          />
          <TextField
            control={form.control}
            name="start"
            label="Start"
            placeholder="min value"
          />
          <TextField
            control={form.control}
            name="increment"
            label="Increment"
            placeholder="1"
          />
          <TextField
            control={form.control}
            name="min_value"
            label="Min value"
            placeholder="1"
          />
          <TextField
            control={form.control}
            name="max_value"
            label="Max value"
            placeholder="type max"
          />
          <TextField
            control={form.control}
            name="cache"
            label="Cache"
            placeholder="1"
          />
          <SwitchField control={form.control} name="cycle" label="Cycle" />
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
