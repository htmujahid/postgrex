import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { EventTriggerInfo, EventTriggerOptions } from "@/data/event-triggers"
import {
  alterEventTriggerSql,
  eventTriggerStatuses,
} from "@/lib/sql/event-trigger"
import { toAlterEventTriggerChanges } from "@/components/event-triggers/event-trigger-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterEventTriggerFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  enabled: z.enum(["enabled", "disabled", "replica", "always"]),
})

export type AlterEventTriggerFormValues = z.infer<
  typeof alterEventTriggerFormSchema
>

const statuses = eventTriggerStatuses.map((status) => ({ name: status }))

export function AlterEventTriggerForm({
  trigger,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  trigger: EventTriggerInfo
  options: EventTriggerOptions | undefined
  onSubmit: (values: AlterEventTriggerFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterEventTriggerFormValues>({
    resolver: zodResolver(alterEventTriggerFormSchema),
    defaultValues: {
      name: trigger.name,
      owner: trigger.owner,
      enabled: trigger.enabled,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterEventTriggerSql(
      toAlterEventTriggerChanges(trigger, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter an event trigger name"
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
            placeholder={trigger.owner}
            options={options?.roles}
          />
          <SelectField
            control={form.control}
            name="enabled"
            label="Status"
            placeholder={trigger.enabled}
            options={statuses}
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
