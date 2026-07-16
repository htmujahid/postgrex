import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { LanguageInfo, LanguageOptions } from "@/data/languages"
import { alterLanguageSql } from "@/lib/sql/language"
import { toAlterLanguageChanges } from "@/components/languages/language-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterLanguageFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
})

export type AlterLanguageFormValues = z.infer<typeof alterLanguageFormSchema>

export function AlterLanguageForm({
  language,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  language: LanguageInfo
  options: LanguageOptions | undefined
  onSubmit: (values: AlterLanguageFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterLanguageFormValues>({
    resolver: zodResolver(alterLanguageFormSchema),
    defaultValues: {
      name: language.name,
      owner: language.owner,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterLanguageSql(
      toAlterLanguageChanges(language, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a language name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <SelectField
          control={form.control}
          name="owner"
          label="Owner"
          placeholder={language.owner}
          options={options?.roles}
        />
      </FieldGroup>
      <Field className="border-t p-4">
        <FieldTitle className="text-xs">SQL</FieldTitle>
        <SqlPreview sql={previewSql} className="h-32" />
      </Field>
      {footer}
    </form>
  )
}
