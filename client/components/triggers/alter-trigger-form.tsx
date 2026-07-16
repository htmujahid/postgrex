import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TriggerInfo } from "@/data/triggers"
import { alterTriggerSql } from "@/lib/sql/trigger"
import { toAlterTriggerChanges } from "@/components/triggers/trigger-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterTriggerFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  enabled: z.enum(["enabled", "disabled", "replica", "always"]),
})

export type AlterTriggerFormValues = z.infer<typeof alterTriggerFormSchema>

const statuses = [
  { name: "enabled" },
  { name: "disabled" },
  { name: "replica" },
  { name: "always" },
]

export function AlterTriggerForm({
  trigger,
  onSubmit,
  header,
  footer,
  className,
}: {
  trigger: TriggerInfo
  onSubmit: (values: AlterTriggerFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterTriggerFormValues>({
    resolver: zodResolver(alterTriggerFormSchema),
    defaultValues: {
      name: trigger.name,
      enabled: trigger.enabled,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterTriggerSql(toAlterTriggerChanges(trigger, values))
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a trigger name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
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
