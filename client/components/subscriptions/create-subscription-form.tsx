import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import { createSubscriptionSql } from "@/lib/sql/subscription"
import { toCreateSubscriptionOptions } from "@/components/subscriptions/subscription-sql"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { TextareaField } from "@/components/form/textarea-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createSubscriptionFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  connection: z.string().min(1, "Connection is required."),
  publications: z.string().min(1, "At least one publication is required."),
  slot_name: z.string(),
  connect: z.boolean(),
  enabled: z.boolean(),
  create_slot: z.boolean(),
  copy_data: z.boolean(),
})

export type CreateSubscriptionFormValues = z.infer<
  typeof createSubscriptionFormSchema
>

export function CreateSubscriptionForm({
  onSubmit,
  header,
  footer,
  className,
}: {
  onSubmit: (values: CreateSubscriptionFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateSubscriptionFormValues>({
    resolver: zodResolver(createSubscriptionFormSchema),
    defaultValues: {
      name: "",
      connection: "",
      publications: "",
      slot_name: "",
      connect: true,
      enabled: true,
      create_slot: true,
      copy_data: true,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createSubscriptionSql(toCreateSubscriptionOptions(values))
  } catch {
    previewSql = "-- Enter a name, a connection and publications"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextareaField
            control={form.control}
            name="connection"
            label="Connection"
            placeholder="host=… port=5432 dbname=… user=…"
            rows={3}
            className="sm:col-span-2"
          />
          <TextField
            control={form.control}
            name="publications"
            label="Publications"
            placeholder="pub_one, pub_two"
          />
          <TextField
            control={form.control}
            name="slot_name"
            label="Slot name"
            placeholder="defaults to the subscription name"
          />
          <SwitchField
            control={form.control}
            name="connect"
            label="Connect to publisher"
          />
          <SwitchField control={form.control} name="enabled" label="Enabled" />
          <SwitchField
            control={form.control}
            name="create_slot"
            label="Create replication slot"
          />
          <SwitchField
            control={form.control}
            name="copy_data"
            label="Copy existing data"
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
