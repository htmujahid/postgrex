import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { EventTriggerOptions } from "@/data/event-triggers"
import {
  createEventTriggerSql,
  eventTriggerEvents,
} from "@/lib/sql/event-trigger"
import { toCreateEventTriggerOptions } from "@/components/event-triggers/event-trigger-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createEventTriggerFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  event: z.string().min(1, "Event is required."),
  function: z.string().min(1, "Function is required."),
  tags: z.string(),
})

export type CreateEventTriggerFormValues = z.infer<
  typeof createEventTriggerFormSchema
>

const events = eventTriggerEvents.map((event) => ({ name: event }))

export function CreateEventTriggerForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: EventTriggerOptions | undefined
  onSubmit: (values: CreateEventTriggerFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateEventTriggerFormValues>({
    resolver: zodResolver(createEventTriggerFormSchema),
    defaultValues: {
      name: "",
      event: "ddl_command_end",
      function: "",
      tags: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createEventTriggerSql(toCreateEventTriggerOptions(values))
  } catch {
    previewSql = "-- Enter a name and pick a function"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="event"
            label="Event"
            placeholder="ddl_command_end"
            options={events}
          />
          <SelectField
            control={form.control}
            name="function"
            label="Function"
            placeholder="Pick an event trigger function"
            options={options?.functions}
          />
          <TextField
            control={form.control}
            name="tags"
            label="Command tags"
            placeholder="CREATE TABLE, DROP TABLE (all when empty)"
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
