import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type {
  TextSearchDictionaryInfo,
  TextSearchDictionaryOptions,
} from "@/data/text-search-dictionaries"
import { alterTextSearchDictionarySql } from "@/lib/sql/text-search-dictionary"
import { toAlterTextSearchDictionaryChanges } from "@/components/text-search-dictionaries/text-search-dictionary-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterTextSearchDictionaryFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  owner: z.string(),
})

export type AlterTextSearchDictionaryFormValues = z.infer<
  typeof alterTextSearchDictionaryFormSchema
>

export function AlterTextSearchDictionaryForm({
  dictionary,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  dictionary: TextSearchDictionaryInfo
  options: TextSearchDictionaryOptions | undefined
  onSubmit: (values: AlterTextSearchDictionaryFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterTextSearchDictionaryFormValues>({
    resolver: zodResolver(alterTextSearchDictionaryFormSchema),
    defaultValues: {
      name: dictionary.name,
      schema: dictionary.schema,
      owner: dictionary.owner,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterTextSearchDictionarySql(
      toAlterTextSearchDictionaryChanges(dictionary, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a dictionary name"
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
            placeholder={dictionary.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={dictionary.owner}
            options={options?.roles}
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
