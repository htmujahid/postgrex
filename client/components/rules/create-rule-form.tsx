import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { RuleOptions } from "@/data/rules"
import { createRuleSql, ruleEvents } from "@/lib/sql/rule"
import { toCreateRuleOptions } from "@/components/rules/rule-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { TextareaField } from "@/components/form/textarea-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createRuleFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  table: z.string().min(1, "Table is required."),
  event: z.enum(ruleEvents),
  condition: z.string(),
  instead: z.boolean(),
  command: z.string().min(1, "Command is required."),
})

export type CreateRuleFormValues = z.infer<typeof createRuleFormSchema>

const eventOptions = ruleEvents.map((event) => ({ name: event }))

export function CreateRuleForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: RuleOptions | undefined
  onSubmit: (values: CreateRuleFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateRuleFormValues>({
    resolver: zodResolver(createRuleFormSchema),
    defaultValues: {
      name: "",
      table: "",
      event: "INSERT",
      condition: "",
      instead: false,
      command: "NOTHING",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createRuleSql(toCreateRuleOptions(values))
  } catch {
    previewSql = "-- Enter a rule name, table and command"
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
            name="event"
            label="Event"
            placeholder="INSERT"
            options={eventOptions}
          />
          <TextField
            control={form.control}
            name="condition"
            label="Condition"
            placeholder="expression"
          />
          <SwitchField control={form.control} name="instead" label="Instead" />
          <TextareaField
            control={form.control}
            name="command"
            label="Command"
            placeholder="NOTHING or an SQL command"
            rows={4}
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
