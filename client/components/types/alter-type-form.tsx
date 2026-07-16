import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TypeInfo, TypeOptions } from "@/data/types"
import { alterTypeSql } from "@/lib/sql/type"
import { toAlterTypeChanges } from "@/components/types/type-sql"
import { FieldList } from "@/components/form/field-list"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterTypeFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  owner: z.string(),
  add_values: z.array(
    z.object({
      value: z.string(),
      placement: z.enum(["last", "before", "after"]),
      neighbor: z.string(),
    }),
  ),
  add_attributes: z.array(z.object({ name: z.string(), type: z.string() })),
})

export type AlterTypeFormValues = z.infer<typeof alterTypeFormSchema>

const placements = [{ name: "last" }, { name: "before" }, { name: "after" }]

export function AlterTypeForm({
  type,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  type: TypeInfo
  options: TypeOptions | undefined
  onSubmit: (values: AlterTypeFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterTypeFormValues>({
    resolver: zodResolver(alterTypeFormSchema),
    defaultValues: {
      name: type.name,
      schema: type.schema,
      owner: type.owner,
      add_values: [],
      add_attributes: [],
    },
  })

  const labelOptions = (type.labels ?? []).map((label) => ({ name: label }))

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterTypeSql(toAlterTypeChanges(type, values))
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a type name"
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
            placeholder={type.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={type.owner}
            options={options?.roles}
          />
        </div>
        {type.kind === "enum" && (
          <FieldList
            control={form.control}
            name="add_values"
            label="Add values"
            addLabel="Add value"
            emptyRow={{ value: "", placement: "last", neighbor: "" }}
            renderRow={(index) => (
              <div className="grid gap-2 sm:grid-cols-3">
                <TextField
                  control={form.control}
                  name={`add_values.${index}.value`}
                  label="Value"
                  placeholder="label"
                />
                <SelectField
                  control={form.control}
                  name={`add_values.${index}.placement`}
                  label="Placement"
                  placeholder="last"
                  options={placements}
                />
                <SelectField
                  control={form.control}
                  name={`add_values.${index}.neighbor`}
                  label="Neighbor"
                  placeholder="existing value"
                  options={labelOptions}
                />
              </div>
            )}
          />
        )}
        {type.kind === "composite" && (
          <FieldList
            control={form.control}
            name="add_attributes"
            label="Add attributes"
            addLabel="Add attribute"
            emptyRow={{ name: "", type: "" }}
            renderRow={(index) => (
              <div className="grid gap-2 sm:grid-cols-2">
                <TextField
                  control={form.control}
                  name={`add_attributes.${index}.name`}
                  label="Name"
                />
                <TextField
                  control={form.control}
                  name={`add_attributes.${index}.type`}
                  label="Type"
                  placeholder="text"
                />
              </div>
            )}
          />
        )}
      </FieldGroup>
      <Field className="border-t p-4">
        <FieldTitle className="text-xs">SQL</FieldTitle>
        <SqlPreview sql={previewSql} className="h-32" />
      </Field>
      {footer}
    </form>
  )
}
