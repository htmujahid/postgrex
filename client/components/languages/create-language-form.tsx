import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { LanguageOptions } from "@/data/languages"
import { createLanguageSql } from "@/lib/sql/language"
import { toCreateLanguageOptions } from "@/components/languages/language-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createLanguageFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  trusted: z.boolean(),
  handler: z.string(),
  inline_handler: z.string(),
  validator: z.string(),
})

export type CreateLanguageFormValues = z.infer<typeof createLanguageFormSchema>

export function CreateLanguageForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: LanguageOptions | undefined
  onSubmit: (values: CreateLanguageFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateLanguageFormValues>({
    resolver: zodResolver(createLanguageFormSchema),
    defaultValues: {
      name: "",
      trusted: false,
      handler: "",
      inline_handler: "",
      validator: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createLanguageSql(toCreateLanguageOptions(values))
  } catch {
    previewSql = "-- Enter a language name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="handler"
            label="Handler"
            placeholder="Select a handler function"
            options={options?.handlers}
            className="sm:col-span-2"
          />
          <TextField
            control={form.control}
            name="inline_handler"
            label="Inline handler"
            placeholder="schema.function"
          />
          <TextField
            control={form.control}
            name="validator"
            label="Validator"
            placeholder="schema.function"
          />
          <SwitchField control={form.control} name="trusted" label="Trusted" />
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
