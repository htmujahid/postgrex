import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { CollationOptions } from "@/data/collations"
import { createCollationSql } from "@/lib/sql/collation"
import { toCreateCollationOptions } from "@/components/collations/collation-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createCollationFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  copy_from: z.string(),
  locale: z.string(),
  provider: z.string(),
  deterministic: z.boolean(),
})

export type CreateCollationFormValues = z.infer<
  typeof createCollationFormSchema
>

const providers = [{ name: "libc" }, { name: "icu" }, { name: "builtin" }]

export function CreateCollationForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: CollationOptions | undefined
  onSubmit: (values: CreateCollationFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateCollationFormValues>({
    resolver: zodResolver(createCollationFormSchema),
    defaultValues: {
      schema: "public",
      name: "",
      copy_from: "",
      locale: "",
      provider: "",
      deterministic: true,
    },
  })

  const values = form.watch()
  const copying = values.copy_from !== ""
  let previewSql: string
  try {
    previewSql = createCollationSql(toCreateCollationOptions(values))
  } catch {
    previewSql = "-- Enter a name and a locale or collation to copy"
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
            className="sm:col-span-2"
          />
          <SelectField
            control={form.control}
            name="copy_from"
            label="Copy from"
            placeholder="define locale instead"
            options={options?.collations}
            className="sm:col-span-2"
          />
          {!copying && (
            <>
              <TextField
                control={form.control}
                name="locale"
                label="Locale"
                placeholder="en_US"
              />
              <SelectField
                control={form.control}
                name="provider"
                label="Provider"
                placeholder="default"
                options={providers}
              />
              <SwitchField
                control={form.control}
                name="deterministic"
                label="Deterministic"
              />
            </>
          )}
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
