import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { DomainOptions } from "@/data/domains"
import { createDomainSql } from "@/lib/sql/domain"
import { toCreateDomainOptions } from "@/components/domains/domain-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createDomainFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  type: z.string().min(1, "Base type is required."),
  default: z.string(),
  not_null: z.boolean(),
  check: z.string(),
})

export type CreateDomainFormValues = z.infer<typeof createDomainFormSchema>

export function CreateDomainForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: DomainOptions | undefined
  onSubmit: (values: CreateDomainFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateDomainFormValues>({
    resolver: zodResolver(createDomainFormSchema),
    defaultValues: {
      name: "",
      schema: "public",
      type: "",
      default: "",
      not_null: false,
      check: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createDomainSql(toCreateDomainOptions(values))
  } catch {
    previewSql = "-- Enter a domain name and base type"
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
            placeholder="public"
            options={options?.schemas}
          />
          <TextField
            control={form.control}
            name="type"
            label="Base type"
            placeholder="text"
          />
          <TextField
            control={form.control}
            name="default"
            label="Default"
            placeholder="expression"
          />
          <SwitchField
            control={form.control}
            name="not_null"
            label="Not null"
          />
          <TextField
            control={form.control}
            name="check"
            label="Check"
            placeholder="VALUE ~ '^[a-z]+$'"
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
