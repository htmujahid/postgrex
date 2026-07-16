import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type {
  SubscriptionInfo,
  SubscriptionOptions,
} from "@/data/subscriptions"
import { alterSubscriptionSql } from "@/lib/sql/subscription"
import { toAlterSubscriptionChanges } from "@/components/subscriptions/subscription-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { TextareaField } from "@/components/form/textarea-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterSubscriptionFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  connection: z.string().min(1, "Connection is required."),
  publications: z.string().min(1, "At least one publication is required."),
  enabled: z.boolean(),
})

export type AlterSubscriptionFormValues = z.infer<
  typeof alterSubscriptionFormSchema
>

export function AlterSubscriptionForm({
  subscription,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  subscription: SubscriptionInfo
  options: SubscriptionOptions | undefined
  onSubmit: (values: AlterSubscriptionFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterSubscriptionFormValues>({
    resolver: zodResolver(alterSubscriptionFormSchema),
    defaultValues: {
      name: subscription.name,
      owner: subscription.owner,
      connection: subscription.connection,
      publications: subscription.publications.join(", "),
      enabled: subscription.enabled,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterSubscriptionSql(
      toAlterSubscriptionChanges(subscription, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a subscription name"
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
            placeholder={subscription.owner}
            options={options?.roles}
            className="sm:col-span-2"
          />
          <TextareaField
            control={form.control}
            name="connection"
            label="Connection"
            rows={3}
            className="sm:col-span-2"
          />
          <TextField
            control={form.control}
            name="publications"
            label="Publications"
            placeholder="pub_one, pub_two"
          />
          <SwitchField control={form.control} name="enabled" label="Enabled" />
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
