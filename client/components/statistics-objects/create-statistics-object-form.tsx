import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { StatisticsObjectOptions } from "@/data/statistics-objects"
import { createStatisticsSql, statisticsKinds } from "@/lib/sql/statistics-object"
import { toCreateStatisticsObjectOptions } from "@/components/statistics-objects/statistics-object-sql"
import { MultiSelectField } from "@/components/form/multi-select-field"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createStatisticsObjectFormSchema = z.object({
  schema: z.string(),
  name: z.string().min(1, "Name is required."),
  table: z.string().min(1, "Table is required."),
  columns: z.string().min(1, "Columns are required."),
  kinds: z.array(z.string()),
})

export type CreateStatisticsObjectFormValues = z.infer<
  typeof createStatisticsObjectFormSchema
>

const kindOptions = statisticsKinds.map((kind) => ({ name: kind }))

export function CreateStatisticsObjectForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: StatisticsObjectOptions | undefined
  onSubmit: (values: CreateStatisticsObjectFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateStatisticsObjectFormValues>({
    resolver: zodResolver(createStatisticsObjectFormSchema),
    defaultValues: {
      schema: "",
      name: "",
      table: "",
      columns: "",
      kinds: [],
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createStatisticsSql(toCreateStatisticsObjectOptions(values))
  } catch {
    previewSql = "-- Enter a name, table and columns"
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
            placeholder="current schema"
            options={options?.schemas}
            className="sm:col-span-2"
          />
          <SelectField
            control={form.control}
            name="table"
            label="Table"
            placeholder="Select a table…"
            options={options?.tables}
            className="sm:col-span-2"
          />
          <TextField
            control={form.control}
            name="columns"
            label="Columns"
            placeholder="a, b"
          />
          <MultiSelectField
            control={form.control}
            name="kinds"
            label="Kinds"
            placeholder="All kinds"
            options={kindOptions}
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
