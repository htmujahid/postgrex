import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { FingerprintIcon, KeyRoundIcon, Link2Icon } from "lucide-react"
import * as z from "zod"

import type { ColumnInfo } from "@/data/columns"
import { insertRowSql } from "@/lib/sql/table"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const rowValueSchema = z.object({
  column: z.string(),
  dataType: z.string(),
  nullable: z.boolean(),
  value: z.string(),
  useDefault: z.boolean(),
})

const createRowFormSchema = z
  .object({ values: z.array(rowValueSchema) })
  .superRefine((data, ctx) => {
    data.values.forEach((row, index) => {
      if (!row.useDefault && !row.nullable && row.value.trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Required.",
          path: ["values", index, "value"],
        })
      }
    })
  })

export type CreateRowFormValues = z.infer<typeof createRowFormSchema>

function columnLabel(column: ColumnInfo) {
  return (
    <span className="inline-flex items-center gap-1">
      {column.isPrimaryKey && (
        <KeyRoundIcon className="size-3 shrink-0 text-amber-500" aria-label="Primary key" />
      )}
      {column.isForeignKey && (
        <Link2Icon className="size-3 shrink-0 text-blue-500" aria-label="Foreign key" />
      )}
      {column.isUnique && !column.isPrimaryKey && (
        <FingerprintIcon
          className="size-3 shrink-0 text-muted-foreground"
          aria-label="Unique"
        />
      )}
      <span>{column.name}</span>
      <span className="font-mono text-[10px] font-normal text-muted-foreground/70">
        {column.dataType}
      </span>
    </span>
  )
}

export function CreateRowForm({
  schema,
  table,
  columns,
  onSubmit,
  header,
  footer,
  className,
}: {
  schema: string
  table: string
  columns: ColumnInfo[]
  onSubmit: (values: CreateRowFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateRowFormValues>({
    resolver: zodResolver(createRowFormSchema),
    defaultValues: {
      values: columns.map((column) => ({
        column: column.name,
        dataType: column.dataType,
        nullable: column.nullable,
        value: "",
        useDefault: column.default !== null || column.isIdentity,
      })),
    },
  })

  const values = form.watch("values")
  let previewSql: string
  try {
    previewSql = insertRowSql(schema, table, values)
  } catch {
    previewSql = "-- Fill in the row's values"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-3 overflow-y-auto p-4">
        {columns.map((column, index) => (
          <div key={column.name} className="grid grid-cols-4 items-end gap-2">
            <TextField
              control={form.control}
              name={`values.${index}.value`}
              label={columnLabel(column)}
              placeholder={
                values[index]?.useDefault ? "DEFAULT" : column.nullable ? "NULL" : undefined
              }
              disabled={values[index]?.useDefault}
              className="col-span-3"
            />
            <SwitchField
              control={form.control}
              name={`values.${index}.useDefault`}
              label="Default"
            />
          </div>
        ))}
      </FieldGroup>
      <Field className="border-t p-4">
        <FieldTitle className="text-xs">SQL</FieldTitle>
        <SqlPreview sql={previewSql} className="h-32" />
      </Field>
      {footer}
    </form>
  )
}
