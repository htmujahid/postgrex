import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { OperatorClassOptions } from "@/data/operator-classes"
import { createOperatorClassSql } from "@/lib/sql/operator-class"
import { toCreateOperatorClassOptions } from "@/components/operator-classes/operator-class-sql"
import { FieldList } from "@/components/form/field-list"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const integer = z
  .string()
  .refine((value) => Number.isInteger(Number(value)) && value !== "", {
    message: "Must be an integer.",
  })

const createOperatorClassFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  method: z.string().min(1, "Access method is required."),
  input_type: z.string().min(1, "Input type is required."),
  is_default: z.boolean(),
  storage: z.string(),
  operators: z.array(z.object({ strategy: integer, operator: z.string() })),
  functions: z.array(z.object({ support: integer, function: z.string() })),
})

export type CreateOperatorClassFormValues = z.infer<
  typeof createOperatorClassFormSchema
>

export function CreateOperatorClassForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: OperatorClassOptions | undefined
  onSubmit: (values: CreateOperatorClassFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateOperatorClassFormValues>({
    resolver: zodResolver(createOperatorClassFormSchema),
    defaultValues: {
      schema: "",
      name: "",
      method: "",
      input_type: "",
      is_default: false,
      storage: "",
      operators: [{ strategy: "1", operator: "" }],
      functions: [{ support: "1", function: "" }],
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createOperatorClassSql(toCreateOperatorClassOptions(values))
  } catch {
    previewSql =
      "-- Enter a schema, name, method, input type and at least one member"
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
            placeholder="Select a schema…"
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="method"
            label="Access method"
            placeholder="Select a method…"
            options={options?.methods}
          />
          <TextField
            control={form.control}
            name="input_type"
            label="Input type"
            placeholder="integer"
          />
          <TextField
            control={form.control}
            name="storage"
            label="Storage type"
            placeholder="input type"
          />
          <SwitchField
            control={form.control}
            name="is_default"
            label="Default for input type"
          />
        </div>
        <FieldList
          control={form.control}
          name="operators"
          label="Operators"
          addLabel="Add operator"
          emptyRow={{ strategy: "1", operator: "" }}
          renderRow={(index) => (
            <div className="grid gap-2 sm:grid-cols-[6rem_1fr]">
              <TextField
                control={form.control}
                name={`operators.${index}.strategy`}
                label="Strategy"
                type="number"
                min={1}
              />
              <TextField
                control={form.control}
                name={`operators.${index}.operator`}
                label="Operator"
                placeholder="<(integer, integer)"
              />
            </div>
          )}
        />
        <FieldList
          control={form.control}
          name="functions"
          label="Functions"
          addLabel="Add function"
          emptyRow={{ support: "1", function: "" }}
          renderRow={(index) => (
            <div className="grid gap-2 sm:grid-cols-[6rem_1fr]">
              <TextField
                control={form.control}
                name={`functions.${index}.support`}
                label="Support"
                type="number"
                min={1}
              />
              <TextField
                control={form.control}
                name={`functions.${index}.function`}
                label="Function"
                placeholder="btint4cmp(integer, integer)"
              />
            </div>
          )}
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
