import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { FunctionOptions } from "@/data/functions"
import { createFunctionSql } from "@/lib/sql/function"
import { toCreateFunctionOptions } from "@/components/functions/function-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { TextareaField } from "@/components/form/textarea-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createFunctionFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  language: z.string().min(1, "Language is required."),
  returns: z.string().min(1, "Return type is required."),
  arguments: z.string(),
  volatility: z.enum(["volatile", "stable", "immutable"]),
  security: z.enum(["invoker", "definer"]),
  or_replace: z.boolean(),
  body: z.string().min(1, "Body is required."),
})

export type CreateFunctionFormValues = z.infer<typeof createFunctionFormSchema>

const volatilities = [
  { name: "volatile" },
  { name: "stable" },
  { name: "immutable" },
]

const securities = [{ name: "invoker" }, { name: "definer" }]

export function CreateFunctionForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: FunctionOptions | undefined
  onSubmit: (values: CreateFunctionFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateFunctionFormValues>({
    resolver: zodResolver(createFunctionFormSchema),
    defaultValues: {
      name: "",
      schema: "public",
      language: "plpgsql",
      returns: "",
      arguments: "",
      volatility: "volatile",
      security: "invoker",
      or_replace: false,
      body: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createFunctionSql(toCreateFunctionOptions(values))
  } catch {
    previewSql = "-- Enter a name, return type and body"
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
            name="language"
            label="Language"
            placeholder="plpgsql"
            options={options?.languages}
          />
          <TextField
            control={form.control}
            name="arguments"
            label="Arguments"
            placeholder="a integer, b text DEFAULT ''"
          />
          <TextField
            control={form.control}
            name="returns"
            label="Returns"
            placeholder="integer"
          />
          <SelectField
            control={form.control}
            name="volatility"
            label="Volatility"
            placeholder="volatile"
            options={volatilities}
          />
          <SelectField
            control={form.control}
            name="security"
            label="Security"
            placeholder="invoker"
            options={securities}
          />
          <SwitchField
            control={form.control}
            name="or_replace"
            label="Or replace"
          />
          <TextareaField
            control={form.control}
            name="body"
            label="Body"
            rows={10}
            placeholder={"BEGIN\n  …\nEND;  -- SQL-language functions take a plain query"}
            className="sm:col-span-2"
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
