import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { DomainInfo, DomainOptions } from "@/data/domains"
import { alterDomainSql } from "@/lib/sql/domain"
import { toAlterDomainChanges } from "@/components/domains/domain-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterDomainFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  owner: z.string(),
  default: z.string(),
  not_null: z.boolean(),
})

export type AlterDomainFormValues = z.infer<typeof alterDomainFormSchema>

export function AlterDomainForm({
  domain,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  domain: DomainInfo
  options: DomainOptions | undefined
  onSubmit: (values: AlterDomainFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterDomainFormValues>({
    resolver: zodResolver(alterDomainFormSchema),
    defaultValues: {
      name: domain.name,
      schema: domain.schema,
      owner: domain.owner,
      default: domain.default ?? "",
      not_null: domain.notNull,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterDomainSql(toAlterDomainChanges(domain, values))
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a domain name"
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
            placeholder={domain.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={domain.owner}
            options={options?.roles}
          />
          <TextField
            control={form.control}
            name="default"
            label="Default"
            placeholder="empty drops the default"
          />
          <SwitchField
            control={form.control}
            name="not_null"
            label="Not null"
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
