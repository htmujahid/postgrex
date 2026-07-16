import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type {
  StatisticsObjectInfo,
  StatisticsObjectOptions,
} from "@/data/statistics-objects"
import { alterStatisticsSql } from "@/lib/sql/statistics-object"
import { toAlterStatisticsObjectChanges } from "@/components/statistics-objects/statistics-object-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterStatisticsObjectFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  schema: z.string(),
})

export type AlterStatisticsObjectFormValues = z.infer<
  typeof alterStatisticsObjectFormSchema
>

export function AlterStatisticsObjectForm({
  statisticsObject,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  statisticsObject: StatisticsObjectInfo
  options: StatisticsObjectOptions | undefined
  onSubmit: (values: AlterStatisticsObjectFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterStatisticsObjectFormValues>({
    resolver: zodResolver(alterStatisticsObjectFormSchema),
    defaultValues: {
      name: statisticsObject.name,
      owner: statisticsObject.owner,
      schema: statisticsObject.schema,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterStatisticsSql(
      toAlterStatisticsObjectChanges(statisticsObject, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a statistics object name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={statisticsObject.owner}
            options={options?.roles}
          />
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder={statisticsObject.schema}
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
