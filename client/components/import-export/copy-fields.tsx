import * as z from "zod"

import { Controller, type Control } from "react-hook-form"

import type { ImportExportOptions } from "@/data/import-export"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export const copyFieldsSchema = z.object({
  table: z.string().min(1, "Table is required."),
  format: z.enum(["csv", "text", "binary"]),
  header: z.boolean(),
  delimiter: z.string().min(1, "Required").max(1, "One character only"),
  quote: z.string().min(1, "Required").max(1, "One character only"),
  escape: z.string().min(1, "Required").max(1, "One character only"),
  nullString: z.string(),
})

export type CopyFieldsValues = z.infer<typeof copyFieldsSchema>

export const copyFieldsDefaults: CopyFieldsValues = {
  table: "",
  format: "csv",
  header: true,
  delimiter: ",",
  quote: '"',
  escape: '"',
  nullString: "",
}

const formats = [
  { name: "csv" },
  { name: "text" },
  { name: "binary" },
]

function HeaderField({ control }: { control: Control<CopyFieldsValues> }) {
  return (
    <Controller
      control={control}
      name="header"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name} className="text-xs">
            Header row
          </FieldLabel>
          <Select
            name={field.name}
            value={field.value ? "yes" : "no"}
            onValueChange={(next) => field.onChange(next === "yes")}
          >
            <SelectTrigger
              id={field.name}
              className="w-full"
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
            >
              <SelectValue placeholder="Yes" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      )}
    />
  )
}

export function CopyOptionsFields({
  control,
  format,
  options,
}: {
  control: Control<CopyFieldsValues>
  format: CopyFieldsValues["format"]
  options: ImportExportOptions | undefined
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <SelectField
        control={control}
        name="table"
        label="Table"
        placeholder="Select a table…"
        options={options?.tables}
        className="sm:col-span-2 lg:col-span-3"
      />
      <SelectField
        control={control}
        name="format"
        label="Format"
        placeholder="csv"
        options={formats}
      />
      {format === "csv" && <HeaderField control={control} />}
      {format !== "binary" && (
        <>
          <TextField
            control={control}
            name="delimiter"
            label="Delimiter"
            placeholder=","
          />
          <TextField
            control={control}
            name="nullString"
            label="Null as"
            placeholder="(empty string)"
          />
        </>
      )}
      {format === "csv" && (
        <>
          <TextField
            control={control}
            name="quote"
            label="Quote character"
            placeholder={'"'}
          />
          <TextField
            control={control}
            name="escape"
            label="Escape character"
            placeholder={'"'}
          />
        </>
      )}
    </div>
  )
}

export function defaultsForFormat(
  format: CopyFieldsValues["format"],
): Pick<CopyFieldsValues, "delimiter" | "nullString"> {
  return format === "text"
    ? { delimiter: "\t", nullString: "\\N" }
    : { delimiter: ",", nullString: "" }
}
