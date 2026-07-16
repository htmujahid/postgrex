import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { ExtensionOptions } from "@/data/extensions"
import { createExtensionSql } from "@/lib/sql/extension"
import { toCreateExtensionOptions } from "@/components/extensions/extension-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createExtensionFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string(),
  version: z.string(),
  cascade: z.boolean(),
})

export type CreateExtensionFormValues = z.infer<
  typeof createExtensionFormSchema
>

export function CreateExtensionForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: ExtensionOptions | undefined
  onSubmit: (values: CreateExtensionFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateExtensionFormValues>({
    resolver: zodResolver(createExtensionFormSchema),
    defaultValues: {
      name: "",
      schema: "",
      version: "",
      cascade: false,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createExtensionSql(toCreateExtensionOptions(values))
  } catch {
    previewSql = "-- Pick an extension"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <SelectField
          control={form.control}
          name="name"
          label="Name"
          placeholder="Pick an available extension"
          options={options?.extensions}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder="extension default"
            options={options?.schemas}
          />
          <TextField
            control={form.control}
            name="version"
            label="Version"
            placeholder="default version"
          />
          <SwitchField
            control={form.control}
            name="cascade"
            label="Cascade (install dependencies)"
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
