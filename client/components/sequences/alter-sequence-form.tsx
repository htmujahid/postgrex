import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { SequenceInfo, SequenceOptions } from "@/data/sequences"
import { alterSequenceSql } from "@/lib/sql/sequence"
import { toAlterSequenceChanges } from "@/components/sequences/sequence-sql"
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

const alterSequenceFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string(),
  owner: z.string(),
  increment: integer,
  min_value: integer,
  max_value: integer,
  cache: integer,
  cycle: z.boolean(),
  restart: integer,
})

export type AlterSequenceFormValues = z.infer<typeof alterSequenceFormSchema>

export function AlterSequenceForm({
  sequence,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  sequence: SequenceInfo
  options: SequenceOptions | undefined
  onSubmit: (values: AlterSequenceFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterSequenceFormValues>({
    resolver: zodResolver(alterSequenceFormSchema),
    defaultValues: {
      name: sequence.name,
      schema: sequence.schema,
      owner: sequence.owner,
      increment: sequence.incrementBy,
      min_value: sequence.minValue,
      max_value: sequence.maxValue,
      cache: sequence.cacheSize,
      cycle: sequence.cycle,
      restart: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterSequenceSql(
      toAlterSequenceChanges(sequence, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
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
            placeholder={sequence.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={sequence.owner}
            options={options?.roles}
          />
          <TextField
            control={form.control}
            name="increment"
            label="Increment"
          />
          <TextField
            control={form.control}
            name="restart"
            label="Restart with"
            placeholder="unchanged"
          />
          <TextField control={form.control} name="min_value" label="Min value" />
          <TextField control={form.control} name="max_value" label="Max value" />
          <TextField control={form.control} name="cache" label="Cache" />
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
