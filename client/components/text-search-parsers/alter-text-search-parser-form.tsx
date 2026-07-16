import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type {
  TextSearchParserInfo,
  TextSearchParserOptions,
} from "@/data/text-search-parsers"
import { alterTextSearchParserSql } from "@/lib/sql/text-search-parser"
import { toAlterTextSearchParserChanges } from "@/components/text-search-parsers/text-search-parser-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterTextSearchParserFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
})

export type AlterTextSearchParserFormValues = z.infer<
  typeof alterTextSearchParserFormSchema
>

export function AlterTextSearchParserForm({
  parser,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  parser: TextSearchParserInfo
  options: TextSearchParserOptions | undefined
  onSubmit: (values: AlterTextSearchParserFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterTextSearchParserFormValues>({
    resolver: zodResolver(alterTextSearchParserFormSchema),
    defaultValues: {
      name: parser.name,
      schema: parser.schema,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterTextSearchParserSql(
      toAlterTextSearchParserChanges(parser, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a parser name"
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
            placeholder={parser.schema}
            options={options?.schemas}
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
