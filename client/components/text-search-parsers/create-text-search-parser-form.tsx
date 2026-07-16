import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TextSearchParserOptions } from "@/data/text-search-parsers"
import { createTextSearchParserSql } from "@/lib/sql/text-search-parser"
import { toCreateTextSearchParserOptions } from "@/components/text-search-parsers/text-search-parser-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createTextSearchParserFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  start: z.string().min(1, "Start function is required."),
  gettoken: z.string().min(1, "Gettoken function is required."),
  end: z.string().min(1, "End function is required."),
  lextypes: z.string().min(1, "Lextypes function is required."),
  headline: z.string(),
})

export type CreateTextSearchParserFormValues = z.infer<
  typeof createTextSearchParserFormSchema
>

export function CreateTextSearchParserForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: TextSearchParserOptions | undefined
  onSubmit: (values: CreateTextSearchParserFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateTextSearchParserFormValues>({
    resolver: zodResolver(createTextSearchParserFormSchema),
    defaultValues: {
      schema: "public",
      name: "",
      start: "",
      gettoken: "",
      end: "",
      lextypes: "",
      headline: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createTextSearchParserSql(
      toCreateTextSearchParserOptions(values),
    )
  } catch {
    previewSql = "-- Enter a name and the parser's support functions"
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
          <TextField
            control={form.control}
            name="start"
            label="Start function"
            placeholder="schema.function"
          />
          <TextField
            control={form.control}
            name="gettoken"
            label="Gettoken function"
            placeholder="schema.function"
          />
          <TextField
            control={form.control}
            name="end"
            label="End function"
            placeholder="schema.function"
          />
          <TextField
            control={form.control}
            name="lextypes"
            label="Lextypes function"
            placeholder="schema.function"
          />
          <TextField
            control={form.control}
            name="headline"
            label="Headline function"
            placeholder="optional"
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
