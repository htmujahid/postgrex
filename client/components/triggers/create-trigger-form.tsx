import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TriggerOptions } from "@/data/triggers"
import { createTriggerSql } from "@/lib/sql/trigger"
import { toCreateTriggerOptions } from "@/components/triggers/trigger-sql"
import { MultiSelectField } from "@/components/form/multi-select-field"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createTriggerFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  table: z.string().min(1, "Table is required."),
  timing: z.enum(["BEFORE", "AFTER", "INSTEAD OF"]),
  events: z.array(z.string()).min(1, "At least one event is required."),
  level: z.enum(["ROW", "STATEMENT"]),
  when: z.string(),
  function: z.string().min(1, "Function is required."),
})

export type CreateTriggerFormValues = z.infer<typeof createTriggerFormSchema>

const timings = [{ name: "BEFORE" }, { name: "AFTER" }, { name: "INSTEAD OF" }]
const events = [
  { name: "INSERT" },
  { name: "UPDATE" },
  { name: "DELETE" },
  { name: "TRUNCATE" },
]
const levels = [{ name: "ROW" }, { name: "STATEMENT" }]

export function CreateTriggerForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: TriggerOptions | undefined
  onSubmit: (values: CreateTriggerFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateTriggerFormValues>({
    resolver: zodResolver(createTriggerFormSchema),
    defaultValues: {
      name: "",
      table: "",
      timing: "BEFORE",
      events: [],
      level: "ROW",
      when: "",
      function: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createTriggerSql(toCreateTriggerOptions(values))
  } catch {
    previewSql = "-- Enter a name, table, events and function"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="table"
            label="Table"
            placeholder="Select a table…"
            options={options?.tables}
            className="sm:col-span-2"
          />
          <SelectField
            control={form.control}
            name="timing"
            label="Timing"
            placeholder="BEFORE"
            options={timings}
          />
          <SelectField
            control={form.control}
            name="level"
            label="For each"
            placeholder="ROW"
            options={levels}
          />
          <MultiSelectField
            control={form.control}
            name="events"
            label="Events"
            placeholder="Select events…"
            options={events}
            className="sm:col-span-2"
          />
          <SelectField
            control={form.control}
            name="function"
            label="Function"
            placeholder="Select a trigger function…"
            options={options?.functions}
            className="sm:col-span-2"
          />
          <TextField
            control={form.control}
            name="when"
            label="When condition"
            placeholder="NEW.status IS DISTINCT FROM OLD.status"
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
