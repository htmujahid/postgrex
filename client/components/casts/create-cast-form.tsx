import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import { createCastSql } from "@/lib/sql/cast"
import { toCreateCastOptions } from "@/components/casts/cast-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createCastFormSchema = z.object({
  source: z.string().min(1, "Source type is required."),
  target: z.string().min(1, "Target type is required."),
  method: z.enum(["function", "binary", "inout"]),
  function: z.string(),
  context: z.enum(["explicit", "assignment", "implicit"]),
})

export type CreateCastFormValues = z.infer<typeof createCastFormSchema>

const methods = [
  { name: "function" },
  { name: "binary" },
  { name: "inout" },
]
const contexts = [
  { name: "explicit" },
  { name: "assignment" },
  { name: "implicit" },
]

export function CreateCastForm({
  onSubmit,
  header,
  footer,
  className,
}: {
  onSubmit: (values: CreateCastFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateCastFormValues>({
    resolver: zodResolver(createCastFormSchema),
    defaultValues: {
      source: "",
      target: "",
      method: "function",
      function: "",
      context: "explicit",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createCastSql(toCreateCastOptions(values))
  } catch {
    previewSql = "-- Enter the source and target types"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            control={form.control}
            name="source"
            label="Source type"
            placeholder="integer"
          />
          <TextField
            control={form.control}
            name="target"
            label="Target type"
            placeholder="text"
          />
          <SelectField
            control={form.control}
            name="method"
            label="Method"
            placeholder="function"
            options={methods}
          />
          <SelectField
            control={form.control}
            name="context"
            label="Context"
            placeholder="explicit"
            options={contexts}
          />
          {values.method === "function" && (
            <TextField
              control={form.control}
              name="function"
              label="Function"
              placeholder="fn_convert(integer)"
              className="sm:col-span-2"
            />
          )}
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
