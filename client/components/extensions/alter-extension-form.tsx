import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { ExtensionInfo, ExtensionOptions } from "@/data/extensions"
import { alterExtensionSql } from "@/lib/sql/extension"
import { toAlterExtensionChanges } from "@/components/extensions/extension-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterExtensionFormSchema = z.object({
  update: z.boolean(),
  update_to: z.string(),
  schema: z.string(),
})

export type AlterExtensionFormValues = z.infer<typeof alterExtensionFormSchema>

export function AlterExtensionForm({
  extension,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  extension: ExtensionInfo
  options: ExtensionOptions | undefined
  onSubmit: (values: AlterExtensionFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterExtensionFormValues>({
    resolver: zodResolver(alterExtensionFormSchema),
    defaultValues: {
      update: false,
      update_to: "",
      schema: extension.schema,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterExtensionSql(
      toAlterExtensionChanges(extension, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- No changes"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder={extension.schema}
            options={options?.schemas}
            className="sm:col-span-2"
          />
          <SwitchField control={form.control} name="update" label="Update" />
          <TextField
            control={form.control}
            name="update_to"
            label="Update to version"
            placeholder={extension.defaultVersion ?? "latest"}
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
