import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TypeOptions } from "@/data/types"
import { createTypeSql } from "@/lib/sql/type"
import { toCreateTypeOptions } from "@/components/types/type-sql"
import { FieldList } from "@/components/form/field-list"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createTypeFormSchema = z
  .object({
    name: z.string().min(1, "Name is required."),
    schema: z.string().min(1, "Schema is required."),
    kind: z.enum(["enum", "composite", "range"]),
    labels: z.array(z.object({ value: z.string() })),
    attributes: z.array(z.object({ name: z.string(), type: z.string() })),
    subtype: z.string(),
    subtype_opclass: z.string(),
    collation: z.string(),
    canonical: z.string(),
    subtype_diff: z.string(),
    multirange_type_name: z.string(),
  })
  .superRefine((values, ctx) => {
    if (
      values.kind === "enum" &&
      !values.labels.some((label) => label.value.trim())
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["labels", 0, "value"],
        message: "An enum type needs at least one label.",
      })
    }
    if (
      values.kind === "composite" &&
      !values.attributes.some(
        (attribute) => attribute.name.trim() && attribute.type.trim(),
      )
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["attributes", 0, "name"],
        message: "A composite type needs at least one attribute.",
      })
    }
    if (values.kind === "range" && !values.subtype.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["subtype"],
        message: "A range type needs a subtype.",
      })
    }
  })

export type CreateTypeFormValues = z.infer<typeof createTypeFormSchema>

const typeKinds = [
  { name: "enum" },
  { name: "composite" },
  { name: "range" },
]

export function CreateTypeForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: TypeOptions | undefined
  onSubmit: (values: CreateTypeFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateTypeFormValues>({
    resolver: zodResolver(createTypeFormSchema),
    defaultValues: {
      name: "",
      schema: "public",
      kind: "enum",
      labels: [{ value: "" }],
      attributes: [{ name: "", type: "" }],
      subtype: "",
      subtype_opclass: "",
      collation: "",
      canonical: "",
      subtype_diff: "",
      multirange_type_name: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createTypeSql(toCreateTypeOptions(values))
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
            placeholder="public"
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="kind"
            label="Kind"
            placeholder="enum"
            options={typeKinds}
          />
        </div>
        {values.kind === "enum" && (
          <FieldList
            control={form.control}
            name="labels"
            label="Labels"
            addLabel="Add label"
            emptyRow={{ value: "" }}
            renderRow={(index) => (
              <TextField
                control={form.control}
                name={`labels.${index}.value`}
                label={`Label ${index + 1}`}
                placeholder="label"
              />
            )}
          />
        )}
        {values.kind === "composite" && (
          <FieldList
            control={form.control}
            name="attributes"
            label="Attributes"
            addLabel="Add attribute"
            emptyRow={{ name: "", type: "" }}
            renderRow={(index) => (
              <div className="grid gap-2 sm:grid-cols-2">
                <TextField
                  control={form.control}
                  name={`attributes.${index}.name`}
                  label="Name"
                />
                <TextField
                  control={form.control}
                  name={`attributes.${index}.type`}
                  label="Type"
                  placeholder="text"
                />
              </div>
            )}
          />
        )}
        {values.kind === "range" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              control={form.control}
              name="subtype"
              label="Subtype"
              placeholder="timestamp with time zone"
              className="sm:col-span-2"
            />
            <TextField
              control={form.control}
              name="subtype_opclass"
              label="Subtype operator class"
            />
            <TextField
              control={form.control}
              name="collation"
              label="Collation"
            />
            <TextField
              control={form.control}
              name="canonical"
              label="Canonical function"
              placeholder="schema.function"
            />
            <TextField
              control={form.control}
              name="subtype_diff"
              label="Subtype diff function"
              placeholder="schema.function"
            />
            <TextField
              control={form.control}
              name="multirange_type_name"
              label="Multirange type name"
              className="sm:col-span-2"
            />
          </div>
        )}
      </FieldGroup>
      <Field className="border-t p-4">
        <FieldTitle className="text-xs">SQL</FieldTitle>
        <SqlPreview sql={previewSql} className="h-40" />
      </Field>
      {footer}
    </form>
  )
}
